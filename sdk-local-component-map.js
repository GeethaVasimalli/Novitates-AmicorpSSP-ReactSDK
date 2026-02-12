// Statically load all "local" components that aren't yet in the npm package
// import MediaCoTodo from '@pega/react-sdk-components/lib/mediaco/ToDo';
import MultiStep from './src/components/override-sdk/infra/MultiStep/MultiStep';
import CaseView from './src/components/override-sdk/template/CaseView/CaseView';
import FlowContainer from './src/components/override-sdk/infra/FlowContainer/FlowContainer';
import Stages from './src/components/override-sdk/infra/Stages/Stages';
import ActionButtons from './src/components/override-sdk/infra/ActionButtons/ActionButtons';
import SelectableCard from './src/components/override-sdk/field/SelectableCard/SelectableCard';
import FieldGroup from './src/components/override-sdk/designSystemExtension/FieldGroup/FieldGroup';
import FieldValueList from './src/components/override-sdk/designSystemExtension/FieldValueList/FieldValueList';
import Details from './src/components/override-sdk/template/Details/Details/Details';
import DetailsTwoColumn from './src/components/override-sdk/template/Details/DetailsTwoColumn/DetailsTwoColumn';
import DetailsThreeColumn from './src/components/override-sdk/template/Details/DetailsThreeColumn/DetailsThreeColumn';
import Novitates_NTDXComponents_HotspotViewer from './src/components/custom-constellation/field/Novitates_NTDXComponents_HotspotViewer';

/* import end - DO NOT REMOVE */

// localSdkComponentMap is the JSON object where we'll store the components that are
// found locally. If not found here, we'll look in the Pega-provided component map

const localSdkComponentMap = {
  // Todo: MediaCoTodo,
  MultiStep,
  CaseView,
  FlowContainer,
  Stages,
  ActionButtons,
  SelectableCard,
  FieldGroup,
  FieldValueList,
  Details,
  DetailsTwoColumn,
  DetailsThreeColumn,
  Novitates_NTDXComponents_HotspotViewer
  /* map end - DO NOT REMOVE */
};

export default localSdkComponentMap;
