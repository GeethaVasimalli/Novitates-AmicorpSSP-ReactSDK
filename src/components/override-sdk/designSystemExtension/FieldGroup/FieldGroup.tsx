import React, { useState } from 'react';
import Grid2 from '@mui/material/Grid2';
import makeStyles from '@mui/styles/makeStyles';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

const useStyles = makeStyles((theme: any) => ({
  root: {
    marginRight: theme.spacing(1),
    marginLeft: theme.spacing(1),
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(1)
  },
  fieldMargin: {
    paddingTop: theme.spacing(1),
    paddingBottom: theme.spacing(1),
    marginTop: theme.spacing(1)
  },
  fullWidth: {
    width: '100%'
  },
  fieldGroupHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    cursor: (_theme: any, isCollapsible?: boolean) => (isCollapsible ? 'pointer' : 'auto')
  },
  instructionText: {
    padding: '5px 0'
  }
}));

const SELECTED_PRODUCT_INFORMATION_CLASS = 'SelectedProductInformation';

function isSelectedProductInformationSection(name: string | undefined): boolean {
  if (!name || typeof name !== 'string') return false;
  const n = name.trim();
  return (
    n === 'Selected Product Information' ||
    n === 'SelectedProductInformation' ||
    n.toLowerCase().includes('selected product')
  );
}

export default function FieldGroup(props: any) {
  const { children, name, collapsible = false, instructions } = props;
  const classes = useStyles(collapsible);
  const [collapsed, setCollapsed] = useState(false);
  const isSelectedProductInformation = isSelectedProductInformationSection(name);

  const headerClickHandler = () => {
    setCollapsed(current => !current);
  };

  const descAndChildren = (
    <Grid2 container>
      <div className={classes.fullWidth}>{children}</div>
    </Grid2>
  );

  return (
    <Grid2 container spacing={4} justifyContent='space-between'>
      <Grid2
        style={{ width: '100%' }}
        className={isSelectedProductInformation ? SELECTED_PRODUCT_INFORMATION_CLASS : undefined}
      >
        {name && (
          <div className={`template-title-container`}>
            {collapsible ? (
              <span
                id='field-group-header'
                className={classes.fieldGroupHeader}
                onClick={headerClickHandler}
                role='button'
                tabIndex={0}
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    headerClickHandler();
                  }
                }}
              >
                {collapsed ? <KeyboardArrowRightIcon /> : <KeyboardArrowDownIcon />}
                <b>{name}</b>
              </span>
            ) : (
              <b>{name}</b>
            )}
          </div>
        )}
        {instructions && instructions !== 'none' && (
          <div className={classes.instructionText} dangerouslySetInnerHTML={{ __html: instructions }} />
        )}
        {!collapsed && descAndChildren}
      </Grid2>
    </Grid2>
  );
}
