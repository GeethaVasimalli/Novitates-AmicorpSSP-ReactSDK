import { Fragment } from 'react/jsx-runtime';
import makeStyles from '@mui/styles/makeStyles';
import Button from '@mui/material/Button';
import { Grid2, Divider, PaletteColor, Theme } from '@mui/material';

import '@mui/material/styles';

declare module '@mui/styles/defaultTheme' {
  interface DefaultTheme extends Theme {
    actionButtons: {
      primary: {
        backgroundColor: string;
        color: string;
      };
      secondary: {
        backgroundColor: string;
        color: string;
      };
      primaryDark: {
        backgroundColor: string;
        color: string;
      };
      secondaryDark: {
        backgroundColor: string;
        color: string;
      };
    };
  }
}

const useStyles = makeStyles(theme => ({
  divider: {
    marginTop: '10px',
    marginBottom: '10px'
  },
  secondaryButton: {
    backgroundColor: theme.actionButtons.secondary.backgroundColor,
    color: theme.actionButtons.secondary.color
  },
  primaryButton: {
    backgroundColor: theme.actionButtons.primary.backgroundColor,
    color: theme.actionButtons.primary.color
  },
  primaryDarkButton: {
    backgroundColor: theme.actionButtons.primaryDark.backgroundColor,
    color: theme.actionButtons.primaryDark.color
  },
  secondaryDarkButton: {
    backgroundColor: theme.actionButtons.secondaryDark.backgroundColor,
    color: theme.actionButtons.secondaryDark.color,
    borderColor: theme.actionButtons.secondaryDark.color,
    borderWidth: '1px',
    borderStyle: 'solid',
    boxShadow: 'none'
  }
}));

/**
 * Override: Add data-action to primary buttons so they can be triggered
 * programmatically (e.g. from SelectableCard to auto-advance).
 */
export default function ActionButtons(props: any) {
  const { arMainButtons = [], arSecondaryButtons = [], onButtonPress } = props;
  const classes = useStyles();
  const localizedVal = PCore.getLocaleUtils().getLocaleValue;
  const localeCategory = 'Assignment';

  function _onButtonPress(sAction: string, sButtonType: string) {
    onButtonPress(sAction, sButtonType);
  }

  return (
    <Fragment>
      <Divider className={classes.divider} />
      <Grid2 container spacing={4} justifyContent='space-between'>
        <Grid2>
          <Grid2 container spacing={1}>
            {arSecondaryButtons.map((sButton: any) => (
              <Grid2 key={sButton.name}>
                <Button
                  className={classes.secondaryDarkButton}
                  color='secondary'
                  variant='contained'
                  onClick={() => _onButtonPress(sButton.jsAction, 'secondary')}
                  data-action={sButton.jsAction}
                >
                  {localizedVal(sButton.name, localeCategory)}
                </Button>
              </Grid2>
            ))}
          </Grid2>
        </Grid2>
        <Grid2>
          <Grid2 container spacing={1}>
            {arMainButtons.map((mButton: any, index: number) => (
              <Grid2 key={mButton.name}>
                <Button
                  className={classes.primaryDarkButton}
                  color='primary'
                  variant='contained'
                  onClick={() => _onButtonPress(mButton.jsAction, 'primary')}
                  data-action={mButton.jsAction}
                  data-assignment-primary={index === 0 ? 'true' : undefined}
                >
                  {localizedVal(mButton.name, localeCategory)}
                </Button>
              </Grid2>
            ))}
          </Grid2>
        </Grid2>
      </Grid2>
    </Fragment>
  );
}
