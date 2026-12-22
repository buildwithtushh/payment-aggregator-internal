import React from 'react';
import { Box, Grid, IconButton, Tooltip } from '@mui/material';
import { InfoOutlined, LanguageRounded } from '@mui/icons-material';
import { FormField } from '&src/components/form/FormFields';
import TextFieldLabel from '&src/components/Label';
import { FormSectionHeader } from '&src/features/payment-aggregator/FormSectionHeader';

/**
 * Web Portal & Technical Integration URL.
 * Supports flexible grid column width (`gridMd`) so it can sit alongside Contact fields in one merged row.
 */
export const MerchantIntegrationSection = ({ formik, disabled, hideHeader = false, gridMd = 4 }) => {
  const { values, errors, touched, handleChange, handleBlur } = formik;

  return (
    <>
      {!hideHeader && (
        <FormSectionHeader
          icon={<LanguageRounded sx={{ fontSize: 18 }} />}
          title="3. Web Portal & Technical Integration"
          subtitle="Website or app environment for Payment Gateway integration."
        />
      )}

      <Grid item xs={12} sm={12} md={gridMd}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, height: 22, mb: 0.5 }}>
          <TextFieldLabel label="Portal / URL / Integrate With" required />
          <Tooltip
            title="Website URL, mobile app name, or ERP/portal where the Payment Gateway will be integrated."
            arrow
            placement="top"
          >
            <IconButton size="small" sx={{ p: 0.2, color: '#176FC1' }} tabIndex={-1}>
              <InfoOutlined sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </Box>
        <FormField
          label=""
          required
          disabled={disabled}
          name="integrateWith"
          placeholder="e.g. https://merchant.com or Mobile App"
          value={values?.integrateWith || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched?.integrateWith && Boolean(errors?.integrateWith)}
          helperText={touched?.integrateWith && errors?.integrateWith}
        />
      </Grid>
    </>
  );
};

export default MerchantIntegrationSection;
