import React, { useState } from 'react';
import {
  Grid,
  Box,
  Button,
  TextField,
  Tooltip,
  IconButton,
  alpha,
} from '@mui/material';
import {
  AssessmentRounded,
  Add as AddIcon,
  InfoOutlined,
} from '@mui/icons-material';
import DialogWithHeader from '&src/components/Dialog/DialogWithHeader';
import { NumberField } from '&src/components/form/FormFields';
import AutocompleteDropdown from '&src/components/AutocompleteDropdown';
import TextFieldLabel from '&src/components/Label';
import useStatusWiseAlert from '&src/components/feedback/ToastNotifications/useStatusWiseAlert';
import { FormSectionHeader } from '&src/features/payment-aggregator/FormSectionHeader';

const LabelWithInfo = ({ label, required, info, action }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 22,
      mb: 0.5,
      gap: 0.5,
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, minWidth: 0 }}>
      <TextFieldLabel label={label} required={required} />
      {info && (
        <Tooltip title={info} arrow placement="top">
          <IconButton size="small" sx={{ p: 0.2, color: '#176FC1' }} tabIndex={-1}>
            <InfoOutlined sx={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
    {action}
  </Box>
);

/**
 * Section 4: Commercial Projections & Banking Business
 */
export const MerchantProjectionsSection = ({
  formik,
  disabled,
  projectionOptions,
  setProjectionOptions,
  hideHeader = false,
}) => {
  const { values, errors, touched, handleChange, handleBlur, setFieldValue, setFieldTouched } = formik;
  const { successNotification, errorNotification } = useStatusWiseAlert();

  const [addProjModalOpen, setAddProjModalOpen] = useState(false);
  const [customProjName, setCustomProjName] = useState('');

  const handleAddProjection = () => {
    const channelName = customProjName.trim();
    if (!channelName) {
      errorNotification('Please enter a payment mode name.');
      return;
    }

    if (setProjectionOptions && !projectionOptions.some((p) => p.toLowerCase() === channelName.toLowerCase())) {
      setProjectionOptions((prev) => [...prev, channelName]);
    }

    const currentSelected = values?.projection ? values.projection.split('|').filter(Boolean) : [];
    if (!currentSelected.includes(channelName)) {
      setFieldValue('projection', [...currentSelected, channelName].join('|'));
    }

    setAddProjModalOpen(false);
    setCustomProjName('');
    successNotification(`Added and selected "${channelName}" in payment modes.`);
  };

  const isNewCustomer = values?.userType === 'new';

  return (
    <>
      {!hideHeader && (
        <FormSectionHeader
          icon={<AssessmentRounded sx={{ fontSize: 18 }} />}
          title="3. Commercial Projections & Banking Business"
          subtitle="Channel breakdown, expected transaction volumes, ticket sizes, and deposit relationship."
        />
      )}

      {/* Payment Modes - Full Width */}
      <Grid item xs={12}>
        <LabelWithInfo
          label="Payment Modes"
          required
          info="Select all payment channels required by the merchant (e.g. UPI, Internet banking, Credit/Debit cards)."
          action={
            !disabled && (
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={<AddIcon sx={{ fontSize: '12px !important' }} />}
                onClick={() => setAddProjModalOpen(true)}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  fontSize: '0.68rem',
                  minHeight: '20px !important',
                  height: '20px',
                  py: 0,
                  px: 0.75,
                  borderRadius: '5px',
                  borderColor: '#176FC1',
                  color: '#176FC1',
                  whiteSpace: 'nowrap',
                  lineHeight: 1,
                  '&:hover': { bgcolor: alpha('#176FC1', 0.08) },
                }}
              >
                Add Mode
              </Button>
            )
          }
        />
        <AutocompleteDropdown
          label=""
          disabled={disabled}
          name="projection"
          multiple
          limitTags={10}
          options={projectionOptions}
          value={
            values?.projection
              ? (Array.isArray(values.projection) ? values.projection : values.projection.split('|').map((s) => s.trim()).filter(Boolean))
              : []
          }
          setFieldValue={(name, newValue) => {
            setFieldValue('projection', Array.isArray(newValue) ? newValue.join('|') : newValue);
          }}
          setFieldTouched={setFieldTouched}
          handleBlur={handleBlur}
          touched={touched}
          errors={errors}
          required
        />
      </Grid>

      {/* 4 Numeric Projection Fields in ONE row on desktop */}
      <Grid item xs={12} sm={6} md={3}>
        <LabelWithInfo
          label="Expected Txns (Yearly)"
          required
          info="Projected total number of online payment transactions per year (minimum 100)."
        />
        <NumberField
          label=""
          required
          disabled={disabled}
          name="avgTransactionYearly"
          placeholder="e.g. 10000"
          type="number"
          value={values?.avgTransactionYearly || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          error={Boolean(touched?.avgTransactionYearly && errors?.avgTransactionYearly)}
          helperText={touched?.avgTransactionYearly && errors?.avgTransactionYearly ? errors?.avgTransactionYearly : ''}
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <LabelWithInfo
          label="Average Ticket Size (₹)"
          required
          info="Expected average value per transaction in INR (minimum ₹500)."
        />
        <NumberField
          label=""
          required
          disabled={disabled}
          name="avgTransactionSize"
          placeholder="e.g. 2500"
          type="number"
          value={values?.avgTransactionSize || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          error={Boolean(touched?.avgTransactionSize && errors?.avgTransactionSize)}
          helperText={touched?.avgTransactionSize && errors?.avgTransactionSize ? errors?.avgTransactionSize : ''}
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <LabelWithInfo
          label={isNewCustomer ? 'Avg Balance (6 Mo.)' : 'Avg Balance (Last 6 Mo.)'}
          required={!isNewCustomer}
          info={
            isNewCustomer
              ? 'Optional for new merchants without an existing Central Bank of India account.'
              : 'Average account balance maintained over the last 6 months (minimum ₹1,000).'
          }
        />
        <NumberField
          label=""
          required={!isNewCustomer}
          disabled={disabled}
          name="averageBalance"
          placeholder={isNewCustomer ? 'Optional' : 'Enter Avg Balance'}
          type="number"
          value={values?.averageBalance || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          error={Boolean(touched?.averageBalance && errors?.averageBalance)}
          helperText={touched?.averageBalance && errors?.averageBalance ? errors?.averageBalance : ''}
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <LabelWithInfo
          label="Account Balance Today (₹)"
          required={!isNewCustomer}
          info={
            isNewCustomer
              ? 'Optional for new merchants without an existing Central Bank of India account.'
              : 'Current balance in the Central Bank of India account as on today (minimum ₹1,000).'
          }
        />
        <NumberField
          label=""
          required={!isNewCustomer}
          disabled={disabled}
          name="accountBalanceToday"
          placeholder={isNewCustomer ? 'Optional' : 'Enter Balance Today'}
          type="number"
          value={values?.accountBalanceToday || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          error={Boolean(touched?.accountBalanceToday && errors?.accountBalanceToday)}
          helperText={touched?.accountBalanceToday && errors?.accountBalanceToday ? errors?.accountBalanceToday : ''}
        />
      </Grid>

      {/* ── Add New Payment Mode Dialog ── */}
      <DialogWithHeader
        open={addProjModalOpen}
        onClose={() => setAddProjModalOpen(false)}
        maxWidth="xs"
        headerText="Add New Payment Mode"
        contentSx={{ p: 2.5, pt: 2 }}
        actionsSx={{ p: 2, pt: 1.5 }}
        actions={
          <>
            <Button onClick={() => setAddProjModalOpen(false)} color="inherit" sx={{ textTransform: 'none' }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleAddProjection}
              sx={{ textTransform: 'none', fontWeight: 700, bgcolor: '#176FC1', borderRadius: '6px' }}
            >
              Add &amp; Select
            </Button>
          </>
        }
      >
        <TextField
          id="custom-payment-mode-name"
          name="customProjName"
          autoFocus
          fullWidth
          size="small"
          label="Payment Mode Name"
          placeholder="e.g. Wallets & Prepaid, Corporate Net Banking, Bharat QR, International Cards"
          value={customProjName}
          onChange={(e) => setCustomProjName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddProjection();
            }
          }}
          sx={{
            mt: 1,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
            },
          }}
        />
      </DialogWithHeader>
    </>
  );
};

export default MerchantProjectionsSection;
