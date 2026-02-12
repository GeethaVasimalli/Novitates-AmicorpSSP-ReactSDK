import React, { createElement } from 'react';
import Grid2 from '@mui/material/Grid2';
import createPConnectComponent from '@pega/react-sdk-components/lib/bridge/react_pconnect';
import { getComponentFromMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';

const PRODUCT_TABLE_CLASS = 'productTable';

export default function DetailsThreeColumn(props: any) {
  const FieldGroup = getComponentFromMap('FieldGroup');
  const { label, showLabel = true, getPConnect, showHighlightedData = false } = props;
  const propsToUse = { label, showLabel, ...getPConnect().getInheritedProps() };
  getPConnect().setInheritedProp('displayMode', 'DISPLAY_ONLY');
  getPConnect().setInheritedProp('readOnly', true);
  const children = getPConnect().getChildren().map((configObject: any, index: number) =>
    createElement(createPConnectComponent(), { ...configObject, key: index.toString() })
  );

  let highlightedDataArr: any[] = [];
  if (showHighlightedData) {
    const { highlightedData = [] } = getPConnect().getRawMetadata().config;
    highlightedDataArr = highlightedData.map((field: any) => {
      field.config.displayMode = 'STACKED_LARGE_VAL';
      if (field.config.value === '@P .pyStatusWork') {
        field.type = 'TextInput';
        field.config.displayAsStatus = true;
      }
      return getPConnect().createComponent(field, '', 0, {});
    });
  }

  return (
    <FieldGroup
      name={propsToUse.showLabel ? propsToUse.label : ''}
      children={[
        showHighlightedData && highlightedDataArr.length > 0 ? (
          <Grid2 key='highlighted' container spacing={1} style={{ padding: '0 0 1em' }} className={PRODUCT_TABLE_CLASS}>
            {highlightedDataArr.map((child, i) => (
              <Grid2 key={`hf-${i + 1}`} size={{ xs: 4 }}>
                {child}
              </Grid2>
            ))}
          </Grid2>
        ) : null,
        <Grid2 key='content' container spacing={1} className={PRODUCT_TABLE_CLASS}>
          {children.map((child, i) => (
            <Grid2 key={`r-${i + 1}`} size={{ xs: 4 }}>
              {child}
            </Grid2>
          ))}
        </Grid2>
      ]}
    />
  );
}
