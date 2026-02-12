import { useState, useEffect, useContext } from 'react';
import makeStyles from '@mui/styles/makeStyles';
import { Alert, Card, CardHeader, Avatar, Typography } from '@mui/material';

import StoreContext from '@pega/react-sdk-components/lib/bridge/Context/StoreContext';
import { Utils } from '@pega/react-sdk-components/lib/components/helpers/utils';
import { isContainerInitialized } from '@pega/react-sdk-components/lib/components/infra/Containers/container-helpers';
import { getComponentFromMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';
import { withSimpleViewContainerRenderer } from '@pega/react-sdk-components/lib/components/infra/Containers/SimpleView/SimpleView';

import {
  addContainerItem,
  getToDoAssignments,
  showBanner,
  hasContainerItems
} from '@pega/react-sdk-overrides/lib/infra/Containers/FlowContainer/helpers';
import type { PConnProps } from '@pega/react-sdk-components/lib/types/PConnProps';

import './FlowContainer.css';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

interface FlowContainerProps extends PConnProps {
  pageMessages: any[];
  rootViewElement: React.ReactNode;
  getPConnectOfActiveContainerItem: Function;
  assignmentNames: string[];
  activeContainerItemID: string;
}

const useStyles = makeStyles(theme => ({
  root: {
    paddingRight: theme.spacing(2),
    paddingLeft: theme.spacing(2),
    paddingTop: theme.spacing(1.5),
    paddingBottom: theme.spacing(1.5),
    marginRight: theme.spacing(1),
    marginLeft: theme.spacing(1),
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(1)
  },
  alert: {
    marginRight: theme.spacing(1),
    marginLeft: theme.spacing(1)
  },
  avatar: {
    backgroundColor: theme.palette.primary.light,
    color: theme.palette.getContrastText(theme.palette.primary.light)
  }
}));

export const FlowContainer = (props: FlowContainerProps) => {
  const Assignment = getComponentFromMap('Assignment');
  const ToDo = getComponentFromMap('Todo');
  const AlertBanner = getComponentFromMap('AlertBanner');
  const Stages = getComponentFromMap('Stages');

  const pCoreConstants = PCore.getConstants();
  const { TODO } = pCoreConstants;
  const todo_headerText = 'To do';

  const {
    getPConnect: getPConnectOfFlowContainer,
    pageMessages,
    rootViewElement,
    getPConnectOfActiveContainerItem,
    assignmentNames,
    activeContainerItemID: itemKey
  } = props;

  const { displayOnlyFA } = useContext<any>(StoreContext);
  const pConnectOfFlowContainer = getPConnectOfFlowContainer();
  const isInitialized = isContainerInitialized(pConnectOfFlowContainer);
  const hasItems = isInitialized && hasContainerItems(pConnectOfFlowContainer);
  const getPConnect = getPConnectOfActiveContainerItem || getPConnectOfFlowContainer;
  const thePConn = getPConnect();
  const containerName = assignmentNames && assignmentNames.length > 0 ? assignmentNames[0] : '';
  const bShowBanner = showBanner(getPConnect);

  const [todo_showTodo, setShowTodo] = useState(false);
  const [todo_caseInfoID, setCaseInfoID] = useState('');
  const [todo_showTodoList, setShowTodoList] = useState(false);
  const [todo_datasource, setTodoDatasource] = useState({});
  const [todo_context, setTodoContext] = useState('');
  const [caseMessages, setCaseMessages] = useState('');
  const [bHasCaseMessages, setHasCaseMessages] = useState(false);
  const [checkSvg, setCheckSvg] = useState('');
  const [buildName, setBuildName] = useState('');
  const [bShowConfirm, setShowConfirm] = useState(false);

  const localizedVal = PCore.getLocaleUtils().getLocaleValue;
  const localeCategory = 'Messages';
  const key = getPConnect()?.getCaseLocaleReference();
  const classes = useStyles();

  const oData = (thePConn.getDataObject && thePConn.getDataObject('')) as any;
  const stagesList = Array.isArray(oData?.caseInfo?.stages) ? oData.caseInfo.stages : [];

  function getBuildName(): string {
    const ourPConn = getPConnect();
    const context = ourPConn.getContextName();
    let viewContainerName = ourPConn.getContainerName();
    if (!viewContainerName) viewContainerName = '';
    return `${context.toUpperCase()}/${viewContainerName.toUpperCase()}`;
  }

  function getTodoVisibility() {
    const caseViewMode = getPConnect().getValue('context_data.caseViewMode');
    if (caseViewMode && caseViewMode === 'review') return true;
    return !(caseViewMode && caseViewMode === 'perform');
  }

  function initComponent() {
    setShowTodo(getTodoVisibility());
    getPConnect().isBoundToState();
    setBuildName(getBuildName());
  }

  useEffect(() => {
    initComponent();
  }, []);

  useEffect(() => {
    if (isInitialized && (pConnectOfFlowContainer.getMetadata() as any).children && !hasItems) {
      addContainerItem(pConnectOfFlowContainer);
    }
  }, [isInitialized, hasItems]);

  useEffect(() => {
    setBuildName(getBuildName());
    let loadingInfo: any;
    try {
      loadingInfo = thePConn.getLoadingStatus();
    } catch (ex) {
      console.error(`${thePConn.getComponentName()}: loadingInfo catch block`);
    }
    const caseViewMode = thePConn.getValue('context_data.caseViewMode');
    const { CASE_INFO: CASE_CONSTS } = pCoreConstants;
    if (caseViewMode && caseViewMode === 'review') {
      setTimeout(() => {
        const todoAssignments = getToDoAssignments(thePConn);
        setCaseInfoID(thePConn.getValue(CASE_CONSTS.CASE_INFO_ID));
        setTodoDatasource({ source: todoAssignments });
        setShowTodo(true);
        setShowTodoList(false);
      }, 100);
    } else if (caseViewMode && caseViewMode === 'perform') {
      setShowTodo(false);
    }
    const theCaseMessages = localizedVal(thePConn.getValue('caseMessages'), localeCategory);
    const rootInfo = PCore.getContainerUtils().getContainerItemData(getPConnect().getTarget(), itemKey);
    const bConfirmView = rootInfo && bShowBanner;
    if (bConfirmView) {
      setCaseMessages(theCaseMessages || localizedVal('Thank you! The next step in this case has been routed appropriately.', localeCategory));
      setHasCaseMessages(true);
      setShowConfirm(true);
      setCheckSvg(Utils.getImageSrc('check', Utils.getSDKStaticConentUrl()));
    } else {
      setHasCaseMessages(false);
      setShowConfirm(false);
    }
  }, [props]);

  const caseId = thePConn.getCaseSummary().content.pyID;
  const urgency = getPConnect().getCaseSummary().assignments ? getPConnect().getCaseSummary().assignments?.[0].urgency : '';
  const operatorInitials = Utils.getInitials(PCore.getEnvironmentInfo().getOperatorName() || '');

  const displayPageMessages = () => {
    const messages = pageMessages ? pageMessages.map(msg => localizedVal(msg.message, 'Messages')) : pageMessages;
    return messages && messages.length > 0 && <AlertBanner id='flowContainerBanner' variant='urgent' messages={messages} />;
  };

  const headerContent =
    stagesList.length > 0 ? (
      <div className='psdk-flow-container-stages'>
        <Stages getPConnect={getPConnect} stages={stagesList} />
      </div>
    ) : (
      <Typography variant='h6' className='psdk-flow-container-header-title'>
        {localizedVal(containerName, undefined, key)}
      </Typography>
    );

  return (
    <div id={buildName} className='psdk-flow-container-top psdk-flow-container'>
      {!bShowConfirm &&
        (!todo_showTodo ? (
          !displayOnlyFA ? (
            <Card className={`${classes.root} psdk-root psdk-flow-container-card`}>
              <CardHeader
                id='assignment-header'
                title={headerContent}
                subheader={`${localizedVal('In', 'Todo')} ${caseId} \u2022 ${localizedVal('Priority', 'Todo')} ${urgency}`}
                avatar={<Avatar className={`${classes.avatar} psdk-avatar`}>{operatorInitials}</Avatar>}
              />
              {displayPageMessages()}
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Assignment getPConnect={getPConnect} itemKey={itemKey}>
                  {rootViewElement}
                </Assignment>
              </LocalizationProvider>
            </Card>
          ) : (
            <Card className={`${classes.root} psdk-root psdk-flow-container-card`}>
              {headerContent}
              {displayPageMessages()}
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Assignment getPConnect={getPConnect} itemKey={itemKey}>
                  {rootViewElement}
                </Assignment>
              </LocalizationProvider>
            </Card>
          )
        ) : (
          <div>
            <ToDo
              key={Math.random()}
              getPConnect={getPConnect}
              caseInfoID={todo_caseInfoID}
              datasource={todo_datasource}
              showTodoList={todo_showTodoList}
              headerText={todo_headerText}
              type={TODO}
              context={todo_context}
              itemKey={itemKey}
              isConfirm
            />
          </div>
        ))}
      {bHasCaseMessages && (
        <div className={`${classes.alert} psdk-alert psdk-flow-container-alert`}>
          <Alert severity='success'>{caseMessages}</Alert>
        </div>
      )}
      {bShowConfirm && bShowBanner && <div>{rootViewElement}</div>}
    </div>
  );
};

export default withSimpleViewContainerRenderer(FlowContainer);
