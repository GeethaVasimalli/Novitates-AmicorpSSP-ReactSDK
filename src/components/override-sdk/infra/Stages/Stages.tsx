import { Breadcrumbs, Card, PaletteColor, Typography } from '@mui/material';
import makeStyles from '@mui/styles/makeStyles';

import type { PConnProps } from '@pega/react-sdk-components/lib/types/PConnProps';

import '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    tertiary: PaletteColor;
  }

  interface PaletteOptions {
    tertiary?: PaletteColor;
  }
}

interface StagesProps extends PConnProps {
  stages: any[];
}

const useStyles = makeStyles(theme => ({
  root: {
    paddingRight: theme.spacing(1),
    paddingLeft: theme.spacing(1),
    paddingTop: theme.spacing(1),
    paddingBottom: theme.spacing(1),
    marginRight: theme.spacing(1),
    marginLeft: theme.spacing(1),
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(1),
    fontFamily: 'Open Sans, sans-serif'
  },
  completedStage: {
    color: theme.palette.text.primary
  },
  currentStage: {
    color: theme.palette.info.dark,
    fontWeight: 600
  },
  futureStage: {
    color: theme.palette.text.disabled
  },
  stageNumber: {
    marginRight: theme.spacing(1),
    fontWeight: 'bold',
    fontSize: '16px',
    borderRadius: '50%',
    width: '32px',
    height: '32px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  stageNumberDefault: {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText
  },
  stageNumberCompleted: {
    backgroundColor: theme.palette.tertiary.main,
    color: theme.palette.tertiary.contrastText
  },
  stageNumberFuture: {
    backgroundColor: theme.palette.action.disabled,
    color: theme.palette.secondary.contrastText
  },
  separatorLine: {
    width: 50,
    height: 0,
    margin: '0 8px',
    borderTop: `5px solid ${theme.palette.text.disabled}`,
    alignSelf: 'center',
    borderRadius: '3px'
  },
  stagesTypographyH5: {
    fontSize: '16px',
    fontWeight: 'bold'
  }
}));

function getFilteredStages(stages: any[]) {
  if (!Array.isArray(stages)) {
    return [];
  }
  return stages.filter(stage => stage.type !== 'Alternate' || (stage.type === 'Alternate' && stage.visited_status === 'active'));
}

/**
 * Override: Stage numbers instead of done icon; horizontal line separator between stages.
 */
export default function Stages(props: StagesProps) {
  const classes = useStyles();

  const { getPConnect, stages } = props;
  const pConn = getPConnect();
  const localizationService = pConn.getLocalizationService();
  const filteredStages = getFilteredStages(stages);
  const currentStageID = pConn.getValue(PCore.getConstants().CASE_INFO.STAGEID, '');
  const stagesObj = filteredStages.map((stage, index, arr) => {
    const theID = stage.ID || stage.id;
    return {
      name: localizationService.getLocalizedText(stage.name),
      id: theID,
      complete: stage.visited_status === 'completed',
      current: theID === currentStageID,
      last: index === arr.length - 1
    };
  });

  function getStage(stage: any, index: number) {
    let theClass;
    if (stage.current) {
      theClass = classes.currentStage;
    } else if (stage.complete) {
      theClass = classes.completedStage;
    } else {
      theClass = classes.futureStage;
    }

    return (
      <span key={index} className={theClass}>
        <Typography
          variant='h5'
          component='span'
          display='inline'
          className={`${classes.stagesTypographyH5} ${classes.stageNumber} ${stage.complete ? classes.stageNumberCompleted : stage.current ? classes.stageNumberDefault : classes.stageNumberFuture}`}
        >
          {index + 1}
        </Typography>
        <Typography variant='h5' component='span' display='inline' className={`${classes.stagesTypographyH5} ${theClass}`}>
          {stage.name}
        </Typography>
      </span>
    );
  }

  const lineSeparator = <span className={classes.separatorLine} aria-hidden />;

  return (
    <Card id='Stages' className={classes.root}>
      <Breadcrumbs aria-label='stages' separator={lineSeparator}>
        {stagesObj.map((stage, index) => getStage(stage, index))}
      </Breadcrumbs>
    </Card>
  );
}
