import React from 'react';
import { Box, Grid, IconButton, Tooltip } from '@mui/material';
import { ContactMailRounded, InfoOutlined } from '@mui/icons-material';
import { EmailField, MobileNoField } from '&src/components/form/FormFields';
import TextFieldLabel from '&src/components/Label';
import { FormSectionHeader } from '&src/features/payment-aggregator/FormSectionHeader';

const LabelWithInfo = ({ label, required, info }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, height: 22, mb: 0.5 }}>
    <TextFieldLabel label={label} required={required} />
    {info && (
      <Tooltip title={info} arrow placement="top">
        <IconButton size="small" sx={{ p: 0.2, color: '#176FC1' }} tabIndex={-1}>
          <InfoOutlined sx={{ fontSize: 15 }} />
        </IconButton>
      </Tooltip>
    )}
  </Box>
);

/**
 * Contact Coordinates (Email & Mobile Number).
 * Supports flexible grid column width (`gridMd`) so it can sit alongside Web Portal Integration in one merged row.
 */
export const MerchantContactSection = ({ formik, disabled, hideHeader = false, gridMd = 4 }) => {
  const { values, errors, touched, handleChange, handleBlur } = formik;

  return (
    <>
      {!hideHeader && (
        <FormSectionHeader
          icon={<ContactMailRounded sx={{ fontSize: 18 }} />}
          title="2. Contact & Authorized Coordinates"
          subtitle="Official contact details for correspondence and alerts."
        />
      )}

      {/* Email */}
      <Grid item xs={12} sm={6} md={gridMd}>
        <LabelWithInfo
          label="Email"
          required
          info="Official merchant email used for quotation dispatch, onboarding updates, and PO notices."
        />
        <EmailField
          label=""
          required
          disabled={disabled}
          name="email"
          placeholder="Enter Email"
          value={values?.email || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched?.email && Boolean(errors?.email)}
          helperText={touched?.email && errors?.email}
        />
      </Grid>

      {/* Mobile Number */}
      <Grid item xs={12} sm={6} md={gridMd}>
        <LabelWithInfo
          label="Mobile Number"
          required
          info="10-digit Indian mobile number of the authorized contact person."
        />
        <MobileNoField
          label=""
          required
          disabled={disabled}
          name="mobileNo"
          placeholder="Enter Mobile Number"
          value={values?.mobileNo || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched?.mobileNo && Boolean(errors?.mobileNo)}
          helperText={touched?.mobileNo && errors?.mobileNo}
        />
      </Grid>
    </>
  );
};

export default MerchantContactSection;
