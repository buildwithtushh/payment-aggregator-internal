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
  AccountBalanceRounded,
  Add as AddIcon,
  InfoOutlined,
} from '@mui/icons-material';
import DialogWithHeader from '&src/components/Dialog/DialogWithHeader';
import { FormField, NumberField } from '&src/components/form/FormFields';
import AutocompleteDropdown from '&src/components/AutocompleteDropdown';
import TextFieldLabel from '&src/components/Label';
import useStatusWiseAlert from '&src/components/feedback/ToastNotifications/useStatusWiseAlert';
import { BUSINESS_CATEGORIES, ENTITY_BUSINESS_CATEGORIES } from '&src/constants/PaymentAggregratorConstant';
import { FormSectionHeader } from '&src/features/payment-aggregator/FormSectionHeader';

/**
 * Compact label row with optional hover info icon tooltip.
 */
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
 * Section 1: Customer & Entity Profile
 * Compact 2-row x 3-column balanced full-screen layout.
 */
export const MerchantEntityProfileSection = ({
  formik,
  disabled,
  hideHeader = false,
}) => {
  const { values, errors, touched, handleChange, handleBlur, setFieldValue, setFieldTouched } = formik;
  const { successNotification, errorNotification } = useStatusWiseAlert();

  const [addCatModalOpen, setAddCatModalOpen] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');

  const [categoryOptions, setCategoryOptions] = useState(() => {
    const defaultList = BUSINESS_CATEGORIES.filter((c) => c !== 'All');
    if (values?.category && !defaultList.includes(values.category)) {
      return [...defaultList, values.category];
    }
    return defaultList;
  });

  const handleAddCustomCategory = () => {
    const trimmed = customCategoryName.trim();
    if (!trimmed) {
      errorNotification('Please enter a category name.');
      return;
    }

    if (!categoryOptions.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setCategoryOptions((prev) => [...prev, trimmed]);
    }

    setFieldValue('category', trimmed);
    setAddCatModalOpen(false);
    setCustomCategoryName('');
    successNotification(`Added and selected category "${trimmed}".`);
  };

  const handleCustomerTypeChange = (nextType) => {
    if (disabled || values?.userType === nextType) return;
    setFieldValue('userType', nextType);
    if (nextType === 'new') {
      setFieldValue('accountNo', '');
      setFieldValue('averageBalance', '');
      setFieldValue('accountBalanceToday', '');
      setFieldTouched('accountNo', false, false);
      setFieldTouched('averageBalance', false, false);
      setFieldTouched('accountBalanceToday', false, false);
    }
  };

  const isNewCustomer = values?.userType === 'new';
  const customerTypeTooltip = isNewCustomer
    ? 'New Merchant Onboarding: Account number is optional. Projections and merchant details can be submitted directly. A Central Bank of India current account will be opened/linked during final sanctioning.'
    : 'Existing Bank Customer: Account number is mandatory to verify relationship, customer profile, and historical banking balances with Central Bank of India.';

  return (
    <>
      {!hideHeader && (
        <FormSectionHeader
          icon={<AccountBalanceRounded sx={{ fontSize: 18 }} />}
          title="1. Customer & Entity Profile"
          subtitle="Customer onboarding type, institution name, account number, category, and operating address."
        />
      )}

      {/* ── Row 1: Customer Type (Segmented Control) | Customer Name | Account Number ── */}
      <Grid item xs={12} md={4}>
        <LabelWithInfo
          label="Customer Type"
          required
          info={customerTypeTooltip}
        />
        <Box
          role="group"
          aria-label="Customer type selection"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            p: '3px',
            height: 40,
            borderRadius: '8px',
            bgcolor: '#f1f5f9',
            border: '1px solid #cbd5e1',
            boxSizing: 'border-box',
            cursor: disabled ? 'not-allowed' : 'default',
          }}
        >
          <Button
            type="button"
            fullWidth
            disabled={disabled}
            disableRipple={disabled}
            onClick={() => handleCustomerTypeChange('existing')}
            sx={{
              flex: 1,
              height: '32px !important',
              minHeight: '32px !important',
              borderRadius: '6px !important',
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.8rem',
              whiteSpace: 'nowrap',
              border: 'none !important',
              pointerEvents: disabled ? 'none' : 'auto',
              cursor: disabled ? 'not-allowed' : 'pointer',
              bgcolor: !isNewCustomer
                ? disabled ? '#94a3b8 !important' : '#0E4F8D !important'
                : 'transparent !important',
              background: !isNewCustomer
                ? disabled
                  ? '#94a3b8 !important'
                  : 'linear-gradient(135deg, #0E4F8D 0%, #176FC1 100%) !important'
                : 'transparent !important',
              color: !isNewCustomer
                ? '#ffffff !important'
                : disabled ? '#94a3b8 !important' : '#475569 !important',
              boxShadow: !isNewCustomer && !disabled
                ? '0 2px 6px rgba(14, 79, 141, 0.28) !important'
                : 'none !important',
              transition: 'all 0.2s ease',
              '&:hover': disabled
                ? {}
                : {
                    bgcolor: !isNewCustomer ? '#0E4F8D !important' : 'rgba(255, 255, 255, 0.7) !important',
                    color: !isNewCustomer ? '#ffffff !important' : '#0E4F8D !important',
                  },
            }}
          >
            Existing Customer
          </Button>
          <Button
            type="button"
            fullWidth
            disabled={disabled}
            disableRipple={disabled}
            onClick={() => handleCustomerTypeChange('new')}
            sx={{
              flex: 1,
              height: '32px !important',
              minHeight: '32px !important',
              borderRadius: '6px !important',
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.8rem',
              whiteSpace: 'nowrap',
              border: 'none !important',
              pointerEvents: disabled ? 'none' : 'auto',
              cursor: disabled ? 'not-allowed' : 'pointer',
              bgcolor: isNewCustomer
                ? disabled ? '#94a3b8 !important' : '#0E4F8D !important'
                : 'transparent !important',
              background: isNewCustomer
                ? disabled
                  ? '#94a3b8 !important'
                  : 'linear-gradient(135deg, #0E4F8D 0%, #176FC1 100%) !important'
                : 'transparent !important',
              color: isNewCustomer
                ? '#ffffff !important'
                : disabled ? '#94a3b8 !important' : '#475569 !important',
              boxShadow: isNewCustomer && !disabled
                ? '0 2px 6px rgba(14, 79, 141, 0.28) !important'
                : 'none !important',
              transition: 'all 0.2s ease',
              '&:hover': disabled
                ? {}
                : {
                    bgcolor: isNewCustomer ? '#0E4F8D !important' : 'rgba(255, 255, 255, 0.7) !important',
                    color: isNewCustomer ? '#ffffff !important' : '#0E4F8D !important',
                  },
            }}
          >
            New Customer
          </Button>
        </Box>
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <LabelWithInfo
          label="Customer / Institution Name"
          required
          info="Legal name of the merchant, institution, or organization applying for payment aggregation."
        />
        <FormField
          label=""
          required
          disabled={disabled}
          name="customerName"
          placeholder="Enter Customer / Institution Name"
          value={values?.customerName || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          helperText={touched?.customerName && errors?.customerName}
        />
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <LabelWithInfo
          label={isNewCustomer ? 'Account Number (Optional)' : 'Account Number'}
          required={!isNewCustomer}
          info={customerTypeTooltip}
        />
        <NumberField
          label=""
          required={!isNewCustomer}
          disabled={disabled}
          name="accountNo"
          placeholder={isNewCustomer ? 'Optional for new customer' : 'Enter Account Number'}
          value={values?.accountNo || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          error={Boolean(touched?.accountNo && errors?.accountNo)}
          helperText={touched?.accountNo && errors?.accountNo ? errors?.accountNo : ''}
        />
      </Grid>

      {/* ── Row 2: Category | Business Category | Operating Address (single-line, same height) ── */}
      <Grid item xs={12} sm={6} md={4}>
        <LabelWithInfo
          label="Category"
          required
          info="Select the merchant sector/category or add a custom category if not listed."
          action={
            !disabled && (
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={<AddIcon sx={{ fontSize: '12px !important' }} />}
                onClick={() => setAddCatModalOpen(true)}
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
                Add
              </Button>
            )
          }
        />
        <AutocompleteDropdown
          label=""
          name="category"
          disabled={disabled}
          options={categoryOptions}
          creatable={true}
          onNewOptionCreated={(newCat) => {
            setCategoryOptions((prev) => Array.from(new Set([...prev, newCat])));
          }}
          value={values?.category || ''}
          setFieldValue={setFieldValue}
          handleBlur={handleBlur}
          touched={touched}
          errors={errors}
          required
        />
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <LabelWithInfo
          label="Business Category"
          required
          info="Entity classification such as Education, Government, Private, Trust, or Healthcare."
        />
        <AutocompleteDropdown
          label=""
          name="businessCategory"
          disabled={disabled}
          options={ENTITY_BUSINESS_CATEGORIES}
          value={values?.businessCategory || ''}
          setFieldValue={setFieldValue}
          handleBlur={handleBlur}
          touched={touched}
          errors={errors}
          required
        />
      </Grid>

      <Grid item xs={12} sm={12} md={4}>
        <LabelWithInfo
          label="Operating Address"
          required
          info="Registered or primary operating address of the merchant/institution."
        />
        <FormField
          label=""
          required
          disabled={disabled}
          name="address"
          placeholder="Enter Operating Address"
          value={values?.address || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched?.address && Boolean(errors?.address)}
          helperText={touched?.address && errors?.address}
        />
      </Grid>

      {/* ── Add Custom Category Dialog ── */}
      <DialogWithHeader
        open={addCatModalOpen}
        onClose={() => setAddCatModalOpen(false)}
        maxWidth="xs"
        headerText="Add New Business Category"
        contentSx={{ p: 2.5, pt: 2 }}
        actionsSx={{ p: 2, pt: 1.5 }}
        actions={
          <>
            <Button onClick={() => setAddCatModalOpen(false)} color="inherit" sx={{ textTransform: 'none' }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleAddCustomCategory}
              sx={{ textTransform: 'none', fontWeight: 700, bgcolor: '#176FC1', borderRadius: '6px' }}
            >
              Add &amp; Select
            </Button>
          </>
        }
      >
        <TextField
          id="custom-category-name"
          name="customCategoryName"
          autoFocus
          fullWidth
          size="small"
          label="Category Name"
          placeholder="e.g. Healthcare Devices, EdTech, Fintech Services"
          value={customCategoryName}
          onChange={(e) => setCustomCategoryName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddCustomCategory();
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

export default MerchantEntityProfileSection;
