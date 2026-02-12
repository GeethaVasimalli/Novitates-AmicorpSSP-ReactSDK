import React, { type PropsWithChildren } from 'react';

import CheckIcon from '@mui/icons-material/Check';
import { getComponentFromMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';
import type { PConnProps } from '@pega/react-sdk-components/lib/types/PConnProps';

import './MultiStep.css';

interface MultiStepProps extends PConnProps {
  itemKey: string;
  actionButtons: any[];
  onButtonPress: any;
  bIsVertical: boolean;
  arNavigationSteps: any;
}

/**
 * Override of Pega MultiStep to display labels for ALL steps (not only the current one).
 * The default implementation only shows mainStep.name when visited_status === 'current'.
 */
export default function MultiStep(props: PropsWithChildren<MultiStepProps>) {
  const AssignmentCard = getComponentFromMap('AssignmentCard');

  const { getPConnect, children, itemKey = '', actionButtons, onButtonPress } = props;
  const { bIsVertical, arNavigationSteps } = props;

  /* Use two-column layout (stepper left, form right) when multiple steps, regardless of Pega's bIsVertical */
  const useTwoColumnLayout = arNavigationSteps?.length > 1;

  let currentStep = arNavigationSteps.find(({ visited_status: vs }: any) => vs === 'current');
  if (!currentStep) {
    const lastActiveStepIndex = arNavigationSteps.findLastIndex(({ visited_status: vs }: any) => vs === 'success');
    currentStep = arNavigationSteps[lastActiveStepIndex >= 0 ? lastActiveStepIndex : 0];
  }

  function _getVBodyClass(index: number): string {
    const baseClass = 'psdk-vertical-step-body';
    const isNotLastStep = index < arNavigationSteps.length - 1;
    return isNotLastStep ? `${baseClass} psdk-vertical-step-line` : baseClass;
  }

  function _getAutoFlexClass(step: any): string {
    const currentStepIndex = arNavigationSteps.findIndex((s: any) => s.ID === currentStep?.ID);
    const totalSteps = arNavigationSteps.length;
    const lastStep = arNavigationSteps[totalSteps - 1];
    const isCurrentStepActive = step.visited_status === 'current';
    const isSecondToLastWithActiveLastStep = currentStepIndex === totalSteps - 2 && lastStep?.visited_status === 'current';
    return isCurrentStepActive || isSecondToLastWithActiveLastStep ? 'flex-auto' : '';
  }

  function isLastStep(index: number): boolean {
    return index === arNavigationSteps.length - 1;
  }

  function buttonPress(sAction: string, sButtonType: string) {
    onButtonPress(sAction, sButtonType);
  }

  const currentStepIndex = arNavigationSteps.findIndex((s: any) => s.ID === currentStep?.ID);
  const actionsAPI = getPConnect()?.getActionsApi?.();

  function handleStepClick(targetIndex: number) {
    if (targetIndex === currentStepIndex || targetIndex < 0 || targetIndex >= arNavigationSteps.length) return;
    if (!actionsAPI || typeof actionsAPI.navigateToStep !== 'function') return;
    const direction = targetIndex > currentStepIndex ? 'next' : 'previous';
    const times = Math.abs(targetIndex - currentStepIndex);
    let count = 0;
    function runNext() {
      if (count >= times) return;
      actionsAPI
        .navigateToStep(direction, itemKey)
        .then(() => {
          count += 1;
          if (count < times) setTimeout(runNext, 150);
        })
        .catch(() => {});
    }
    runNext();
  }

  return (
    <div>
      {useTwoColumnLayout ? (
        /* Two-column layout: stepper on left, form on right */
        <div className='psdk-multistep-two-column'>
          <div className='psdk-multistep-stepper-column'>
            <div className='psdk-vertical-stepper psdk-vertical-stepper-nav-only'>
              {arNavigationSteps.map((mainStep: any, index: number) => (
                <div key={mainStep.actionID} className={`psdk-vertical-step ${mainStep.visited_status}`}>
                  <div
                    className={`psdk-vertical-step-header ${mainStep.visited_status} psdk-vertical-step-header-clickable`}
                    role='button'
                    tabIndex={0}
                    onClick={() => handleStepClick(index)}
                    onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), handleStepClick(index))}
                    aria-label={`${mainStep.name}, step ${index + 1}`}
                  >
                    <div className='psdk-vertical-step-icon'>
                      <div className='psdk-vertical-step-icon-content'>
                        <CheckIcon className='psdk-step-check-icon' fontSize='small' />
                      </div>
                    </div>
                    <div className='psdk-vertical-step-label-wrap'>
                      <div className='psdk-vertical-step-label'>{mainStep.name}</div>
                      {mainStep.description && <div className='psdk-vertical-step-description'>{mainStep.description}</div>}
                    </div>
                  </div>
                  {index < arNavigationSteps.length - 1 && <div className='psdk-vertical-step-connector' />}
                </div>
              ))}
            </div>
          </div>
          <div className='psdk-multistep-content-column'>
            {arNavigationSteps.map((mainStep: any) => (
              <React.Fragment key={mainStep.actionID}>
                {mainStep?.steps
                  ? mainStep.steps.map(
                      (subStep: any) =>
                        subStep.visited_status === 'current' && (
                          <AssignmentCard
                            key={subStep.ID}
                            getPConnect={getPConnect}
                            itemKey={itemKey}
                            actionButtons={actionButtons}
                            onButtonPress={buttonPress}
                          >
                            {children}
                          </AssignmentCard>
                        )
                    )
                  : mainStep.ID === currentStep?.ID && (
                      <AssignmentCard getPConnect={getPConnect} itemKey={itemKey} actionButtons={actionButtons} onButtonPress={buttonPress}>
                        {children}
                      </AssignmentCard>
                    )}
              </React.Fragment>
            ))}
          </div>
        </div>
      ) : (
        <div className='psdk-horizontal-stepper'>
          <div className='psdk-horizontal-stepper-header-container'>
            {arNavigationSteps.map((mainStep: any, index: number) => (
              <React.Fragment key={mainStep.actionID}>
                <div
                  className={`psdk-horizontal-step-header ${mainStep.visited_status} psdk-step-header-clickable`}
                  role='button'
                  tabIndex={0}
                  onClick={() => handleStepClick(index)}
                  onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), handleStepClick(index))}
                  aria-label={`${mainStep.name}, step ${index + 1}`}
                >
                  <div className='psdk-horizontal-step-icon'>
                    <div className='psdk-horizontal-step-icon-content'>
                      <span>{index + 1}</span>
                    </div>
                  </div>
                  <div className='psdk-horizontal-step-label'>{mainStep.name}</div>
                </div>
                {!isLastStep(index) && <div className={`psdk-horizontal-step-line ${_getAutoFlexClass(mainStep)}`} />}
              </React.Fragment>
            ))}
          </div>
          {arNavigationSteps.map((mainStep: any) => (
            <React.Fragment key={mainStep.actionID}>
              {mainStep.steps && (
                <ul style={{ paddingInlineStart: '0rem', marginLeft: '35px' }}>
                  {mainStep.steps.map((subStep: any) => (
                    <li key={subStep.ID} className='psdk-sub-step-list'>
                      <div style={{ display: 'inline-flex' }}>
                        {subStep.visited_status === 'current' && <img className='psdk-current-svg-icon' src='{svgCurrent}' alt='' />}
                        {subStep.visited_status !== 'current' && <img className='psdk-not-current-svg-icon' src='{svgNotCurrent}' alt='' />}
                        <label className={subStep.visited_status === 'current' ? 'psdk-sub-step-current' : 'psdk-sub-step-not-current'}>
                          {subStep.name}
                        </label>
                      </div>
                      {subStep.visited_status === 'current' && (
                        <AssignmentCard getPConnect={getPConnect} itemKey={itemKey} actionButtons={actionButtons} onButtonPress={buttonPress}>
                          {children}
                        </AssignmentCard>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {!mainStep?.steps && mainStep.ID === currentStep?.ID && (
                <AssignmentCard getPConnect={getPConnect} itemKey={itemKey} actionButtons={actionButtons} onButtonPress={buttonPress}>
                  {children}
                </AssignmentCard>
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
