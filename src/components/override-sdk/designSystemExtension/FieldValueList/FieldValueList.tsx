import React from 'react';
import Grid2 from '@mui/material/Grid2';
import Typography from '@mui/material/Typography';
import makeStyles from '@mui/styles/makeStyles';

const useStyles = makeStyles((theme: any) => ({
  root: {
    marginRight: theme.spacing(1),
    marginLeft: theme.spacing(1),
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(1)
  },
  fieldLabel: {
    fontWeight: 400,
    color: theme.palette.text.secondary
  },
  fieldValue: {
    color: theme.palette.text.primary
  },
  noPaddingTop: {
    paddingTop: '0 !important'
  },
  noPaddingBottom: {
    paddingBottom: '0 !important'
  }
}));

function formatItemValue(value: any): string {
  let formattedVal = value;
  if (formattedVal === undefined || formattedVal === '') {
    formattedVal = '---';
  }
  return formattedVal;
}

const PRODUCT_VALUE_CLASS = 'productValue';

export default function FieldValueList(props: any) {
  const { name, value, variant = 'inline', isHtml = false } = props;
  const classes = useStyles();

  function getGridItemLabel() {
    return (
      <Grid2 size={{ xs: variant === 'stacked' ? 12 : 4 }} className={variant === 'stacked' ? classes.noPaddingBottom : ''}>
        <Typography variant='body2' component='span' className={classes.fieldLabel}>
          {name}
        </Typography>
      </Grid2>
    );
  }

  function getGridItemValue() {
    const formattedValue = formatItemValue(value);
    const valueSize = variant === 'stacked' || !name ? 12 : 8;
    const valueClassName = [
      variant === 'stacked' ? classes.noPaddingTop : '',
      valueSize === 8 ? PRODUCT_VALUE_CLASS : ''
    ].filter(Boolean).join(' ');

    return (
      <Grid2 size={{ xs: valueSize }} className={valueClassName}>
        {isHtml ? (
          <div dangerouslySetInnerHTML={{ __html: formattedValue }} />
        ) : (
          <Typography
            variant={variant === 'stacked' ? 'h6' : 'body2'}
            component='span'
            className={classes.fieldValue}
          >
            {formattedValue}
          </Typography>
        )}
      </Grid2>
    );
  }

  return (
    <Grid2 container spacing={4} justifyContent='space-between'>
      {name ? getGridItemLabel() : null}
      {getGridItemValue()}
    </Grid2>
  );
}
