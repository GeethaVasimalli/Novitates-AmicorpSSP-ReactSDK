import { Radio, Checkbox, FormControlLabel, Card, CardContent, Typography } from '@mui/material';
import { resolveReferenceFields } from '@pega/react-sdk-components/lib/components/field/SelectableCard/utils';

import './SelectableCard.css';

const SELECTABLE_CARD_CLASS = 'psdk-selectable-card';

/** Fixed width for each card. */
const CARD_WIDTH_PX = 274;

/** Custom image styles – edit here to change the rendered <img> (no CSS file). */
const selectableCardImageStyle: React.CSSProperties = {
  width: '52px',
  height: '52px',
  objectFit: 'cover',
  borderRadius: '50%',
  backgroundColor: 'transparent',
  maxWidth: '100%'
};

const defaultImageProps = {
  imagePosition: 'none',
  imageSize: 'small',
  showImageDescription: false,
  imageField: '',
  imageDescription: ''
};

/** Turns card label value (e.g. "Monthly", "Quarterly", "Annually") into a CSS-safe class name. */
function toValueClassName(value: unknown): string {
  if (value == null || value === '') return '';
  const s = String(value).trim().toLowerCase().replace(/\s+/g, '-');
  return s.replace(/[^a-z0-9-]/g, '') || '';
}

export default function SelectableCard(props: any) {
  const {
    getPConnect,
    type,
    image = defaultImageProps,
    dataSource,
    recordKey = '',
    className = '',
    cardLabel,
    hideFieldLabels = false,
    readOnly,
    disabled,
    readOnlyList = [],
    displayMode,
    radioBtnValue,
    onChange,
    onBlur,
    onClick,
    onKeyDown,
    additionalProps: rawAdditionalProps,
    testId,
    setIsRadioCardSelected,
    showNoValue = false
  } = props;

  /* additionalProps for Radio/Checkbox (cardClassName is read later from config/additionalProps) */
  const { cardClassName = '', ...additionalProps } = rawAdditionalProps || {};

  const { imagePosition, imageSize, showImageDescription, imageField = '', imageDescription = '' } = image;

  const pConn = getPConnect();

  if (showNoValue) return <Typography>No Value</Typography>;

  /* cardClassName: additionalProps, field config, or fallback by cardLabel (ProductName → products, ServicesList → ServicesList, Heading → serviceList, PackageName → PackageName) */
  const fieldConfig = pConn.getRawMetadata?.()?.config || {};
  const cardClassNameResolved =
    (typeof rawAdditionalProps?.cardClassName === 'string' && rawAdditionalProps.cardClassName) ||
    (typeof fieldConfig?.cardClassName === 'string' && fieldConfig.cardClassName) ||
    (cardLabel === 'ProductName'
      ? 'products'
      : cardLabel === 'ServicesList'
        ? 'ServicesList'
        : cardLabel === 'Heading'
          ? 'serviceList'
          : cardLabel === 'PackageName'
            ? 'PackageName'
            : '');
  const sectionClassResolved = cardClassNameResolved ? `${SELECTABLE_CARD_CLASS} ${cardClassNameResolved}`.trim() : SELECTABLE_CARD_CLASS;
  const cardClassNamesResolved = [SELECTABLE_CARD_CLASS, className, cardClassNameResolved].filter(Boolean).join(' ');

  const cardDataSource = readOnly || displayMode === 'DISPLAY_ONLY' ? readOnlyList || [] : dataSource?.source;
  const imageDescriptionKey = showImageDescription ? imageDescription : undefined;
  let radioItemSelected = false;

  return (
    <div className={sectionClassResolved}>
      {(cardDataSource || []).map((item: any) => {
        const resolvedFields = resolveReferenceFields(item, hideFieldLabels, recordKey, pConn);
        const commonProps = {
          id: item[recordKey],
          key: item[recordKey],
          fields: resolvedFields,
          label: item[cardLabel]
        };

        /* Per-card class from label value (e.g. "Monthly" → "monthly") for styling monthly/quarterly/annually separately */
        const valueClass = toValueClassName(item[cardLabel]);
        const cardClassNameWithValue = valueClass
          ? `${cardClassNamesResolved} ${valueClass}`.trim()
          : cardClassNamesResolved;

        const imageSrc = item[imageField];
        const imageConfig = imageSrc
          ? {
              src: imageSrc,
              alt: showImageDescription && imageDescriptionKey ? item[imageDescriptionKey] : '',
              style: selectableCardImageStyle
            }
          : undefined;

        const cardContent = (
          <Card className={cardClassNameWithValue} style={{ display: 'flex' }} data-testid={testId}>
            {imageConfig && <img src={imageConfig.src} alt={imageConfig.alt} style={imageConfig.style} />}
            <CardContent>
              <Typography variant='body1'>{item[cardLabel]}</Typography>
              {commonProps.fields.map((field: any, index: number) => (
                <Typography key={index} variant='body2'>
                  {field.value}
                </Typography>
              ))}
            </CardContent>
          </Card>
        );

        if (displayMode === 'DISPLAY_ONLY') {
          return cardContent;
        }

        const value = item[recordKey];
        const isChecked = type === 'radio' ? radioBtnValue === value : readOnlyList.some((d: any) => d[recordKey] === value);

        const handleCardClick = (e: React.MouseEvent) => {
          e.stopPropagation();
          if (disabled) return;
          if (type === 'radio') {
            onChange?.({ target: { value } } as any);
            onBlur?.({ target: { value } } as any);
            /* Services only: trigger Next (primary) button after selection */
            if (cardLabel === 'Services') {
              setTimeout(() => {
                (document.querySelector('[data-assignment-primary="true"]') as HTMLButtonElement)?.click();
              }, 0);
            }
          } else {
            /* checkbox: SDK Checkbox.js looks up item by e.target.id and uses e.target.checked for add/remove */
            const syntheticEvent = {
              target: { id: value, value, checked: !isChecked },
              stopPropagation: () => {}
            } as any;
            onChange?.(syntheticEvent);
            onBlur?.(syntheticEvent);
          }
          onClick?.();
        };

        const component = (
          <div key={item[recordKey]} style={{ paddingTop: '15px' }}>
            <Card
              className={cardClassNameWithValue}
              style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                cursor: disabled ? 'default' : 'pointer',
                padding: '8px'
              }}
              data-testid={testId}
              onClick={handleCardClick}
            >
              <CardContent
                style={{
                  ...((imagePosition === 'inline-start' || imagePosition === 'inline-end') && {
                    display: 'flex',
                    height: '100%'
                  }),
                  ...(imagePosition === 'inline-end' && { flexDirection: 'row-reverse' })
                }}
              >
                {imageConfig && (
                  <div
                    style={{
                      ...((imagePosition === 'inline-start' || imagePosition === 'inline-end') && {
                        width: '52px',
                        display: 'flex',
                        alignItems: 'center'
                      })
                    }}
                  >
                    <img src={imageConfig.src} alt={imageConfig.alt} style={selectableCardImageStyle} />
                  </div>
                )}
                <div
                  style={{
                    ...((imagePosition === 'inline-start' || imagePosition === 'inline-end') && { width: '80%' })
                  }}
                >
                  {type === 'radio' ? (
                    <FormControlLabel
                      control={
                        <Radio
                          value={item[recordKey]}
                          checked={radioBtnValue === item[recordKey]}
                          onChange={onChange}
                          onBlur={onBlur}
                          onClick={onClick}
                          onKeyDown={onKeyDown}
                          disabled={disabled}
                          {...additionalProps}
                        />
                      }
                      label={<Typography variant='body1'>{item[cardLabel]}</Typography>}
                    />
                  ) : (
                    <FormControlLabel
                      control={
                        <Checkbox
                          id={item[recordKey]}
                          getPConnect={getPConnect}
                          checked={readOnlyList.some((data: any) => data[recordKey] === item[recordKey])}
                          onChange={onChange}
                          onBlur={onBlur}
                          onClick={onClick}
                          onKeyDown={onKeyDown}
                          disabled={disabled}
                          {...additionalProps}
                        />
                      }
                      label={<Typography variant='body1'>{item[cardLabel]}</Typography>}
                    />
                  )}

                  {commonProps.fields.map((field: any, index: number) => (
                    <div
                      key={index}
                      style={{
                        fontSize: '0.875rem',
                        ...(field.type !== 'TextArea' && { display: 'flex', flexDirection: 'column' })
                      }}
                    >
                      {field.name && <div style={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}>{field.name}</div>}
                      <div>{field?.value?.props?.value}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        );

        if (type === 'radio' && radioBtnValue === item[recordKey]) {
          radioItemSelected = true;
        }

        return component;
      })}

      {type === 'radio' && setIsRadioCardSelected && setIsRadioCardSelected(radioItemSelected)}
    </div>
  );
}
