import React, { useState, useEffect } from 'react';
import {
  Box,
  Chip,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Radio,
  RadioGroup,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material';
import {
  FolderSharedRounded,
  BadgeRounded,
  CloudUploadRounded,
  RateReviewRounded,
  DescriptionRounded,
  InfoOutlined,
} from '@mui/icons-material';
import FileUploadOrView from '&src/components/FileUploadOrView';
import AutocompleteDropdown from '&src/components/AutocompleteDropdown';
import TextFieldLabel from '&src/components/Label';
import { FormSectionHeader } from '&src/features/payment-aggregator/FormSectionHeader';
import {
  KYC_DOCUMENT_TYPES,
  RECOMMENDATION_OPTION_TYPES,
} from '&src/constants/PaymentAggregratorConstant';

/**
 * Reusable component for Branch (BO), Regional (RO), and Zonal (ZO) Recommendations.
 * - Editable mode: Compact card (`md={4}` or `md={6}`) with 2 option types (Upload PDF or Enter Remarks).
 * - Submitted / read-only mode: Hides all option type controls & wrapper card — shows ONLY the clean file card and/or remarks.
 */
const RecommendationCard = ({
  title,
  officeBadge,
  fileFieldName,
  typeFieldName,
  remarksFieldName,
  fileLabel,
  updateDetails,
  formik,
  canEdit,
  formClosed,
  gridMd = 4,
  required = false,
}) => {
  const { values, errors, touched, handleChange, handleBlur, setFieldValue, setFieldTouched } = formik;

  const existingFileId = updateDetails?.[fileFieldName] || values?.[fileFieldName] || null;
  const existingRemarks = (values?.[remarksFieldName] ?? updateDetails?.[remarksFieldName] ?? '').trim();

  // Resolve active option type ('upload' | 'remarks')
  const selectedType =
    values?.[typeFieldName] ||
    (!existingFileId && existingRemarks ? 'remarks' : 'upload');

  // ── SUBMITTED / READ-ONLY MODE: Show ONLY the clean compact file card / remarks (no radio option types) ──
  if (!canEdit) {
    if (existingFileId && !existingRemarks) {
      return (
        <Grid item xs={12} sm={6} md={4}>
          <FileUploadOrView
            appId={updateDetails?.[fileFieldName]}
            touched={touched}
            helperText={errors}
            canUpload={false}
            disabled={true}
            isSubmitted={true}
            name={fileFieldName}
            label={fileLabel}
            value={values?.[fileFieldName]}
            setFieldValue={setFieldValue}
            required={false}
            formClosed={formClosed}
          />
        </Grid>
      );
    }

    if (!existingFileId && existingRemarks) {
      return (
        <Grid item xs={12} sm={6} md={4}>
          <TextFieldLabel label={fileLabel} />
          <Paper
            elevation={0}
            sx={{
              mt: 0.8,
              p: '10px 14px',
              minHeight: 52,
              borderRadius: '8px',
              bgcolor: '#f8fafc',
              border: '1px solid #cbd5e1',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Typography
              variant="body2"
              color="#0f172a"
              sx={{ whiteSpace: 'pre-wrap', fontSize: '0.82rem', lineHeight: 1.45 }}
            >
              {existingRemarks}
            </Typography>
          </Paper>
        </Grid>
      );
    }

    if (existingFileId && existingRemarks) {
      return (
        <>
          <Grid item xs={12} sm={6} md={4}>
            <FileUploadOrView
              appId={updateDetails?.[fileFieldName]}
              touched={touched}
              helperText={errors}
              canUpload={false}
              disabled={true}
              isSubmitted={true}
              name={fileFieldName}
              label={fileLabel}
              value={values?.[fileFieldName]}
              setFieldValue={setFieldValue}
              required={false}
              formClosed={formClosed}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextFieldLabel label={`${fileLabel} Remarks`} />
            <Paper
              elevation={0}
              sx={{
                mt: 0.8,
                p: '10px 14px',
                minHeight: 52,
                borderRadius: '8px',
                bgcolor: '#f8fafc',
                border: '1px solid #cbd5e1',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Typography
                variant="body2"
                color="#0f172a"
                sx={{ whiteSpace: 'pre-wrap', fontSize: '0.82rem', lineHeight: 1.45 }}
              >
                {existingRemarks}
              </Typography>
            </Paper>
          </Grid>
        </>
      );
    }

    // Neither file nor remarks submitted yet
    return (
      <Grid item xs={12} sm={6} md={4}>
        <FileUploadOrView
          appId={null}
          touched={touched}
          helperText={errors}
          canUpload={false}
          disabled={true}
          isSubmitted={true}
          name={fileFieldName}
          label={fileLabel}
          value={null}
          setFieldValue={setFieldValue}
          required={false}
          formClosed={formClosed}
        />
      </Grid>
    );
  }

  // ── EDITABLE MODE: Compact card with 2 option types + file uploader or remarks input ──
  return (
    <Grid item xs={12} md={gridMd}>
      <Paper
        elevation={0}
        sx={(theme) => ({
          p: 1.8,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '10px',
          border: `1px solid ${theme.palette.divider}`,
          bgcolor: '#fafcff',
          transition: 'border-color 0.2s ease',
          '&:hover': { borderColor: alpha(theme.palette.primary.main, 0.5) },
        })}
      >
        {/* Header Row */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <RateReviewRounded sx={{ fontSize: 17, color: 'primary.main' }} />
            <Typography variant="subtitle2" fontWeight={700} color="text.primary" sx={{ fontSize: '0.86rem' }}>
              {title}
            </Typography>
            <Chip
              label={officeBadge}
              size="small"
              sx={{
                height: 19,
                fontSize: '0.66rem',
                fontWeight: 700,
                bgcolor: '#e0f2fe',
                color: '#0369a1',
                border: '1px solid #bae6fd',
              }}
            />
            {required && (
              <Chip
                label="Required"
                size="small"
                sx={{
                  height: 19,
                  fontSize: '0.66rem',
                  fontWeight: 700,
                  bgcolor: '#fee2e2',
                  color: '#b91c1c',
                  border: '1px solid #fecaca',
                }}
              />
            )}
          </Box>
          <Tooltip title="Choose either to upload a signed recommendation PDF or enter recommendation remarks directly." arrow placement="top">
            <IconButton size="small" sx={{ p: 0.2, color: '#176FC1' }} tabIndex={-1}>
              <InfoOutlined sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </Box>

        {/* 2 Option Types Selector */}
        <Box sx={{ mb: 1.2 }}>
          <RadioGroup
            name={typeFieldName}
            value={selectedType}
            onChange={(e) => {
              const nextVal = e.target.value;
              setFieldValue(typeFieldName, nextVal, true);
              if (nextVal === 'upload') {
                setFieldTouched(remarksFieldName, false, false);
              } else {
                setFieldTouched(fileFieldName, false, false);
              }
            }}
            sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 0.8 }}
          >
            {RECOMMENDATION_OPTION_TYPES.map((opt) => {
              const isSelected = selectedType === opt.value;
              const shortLabel = opt.value === 'upload' ? 'Upload PDF' : 'Enter Remarks';
              return (
                <FormControlLabel
                  key={opt.value}
                  value={opt.value}
                  control={<Radio size="small" sx={{ p: 0.5 }} />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                      {opt.value === 'upload' ? (
                        <CloudUploadRounded sx={{ fontSize: 14, color: isSelected ? 'primary.main' : 'text.secondary' }} />
                      ) : (
                        <RateReviewRounded sx={{ fontSize: 14, color: isSelected ? 'primary.main' : 'text.secondary' }} />
                      )}
                      <Typography variant="body2" fontWeight={isSelected ? 700 : 500} sx={{ fontSize: '0.76rem', whiteSpace: 'nowrap' }}>
                        {shortLabel}
                      </Typography>
                    </Box>
                  }
                  sx={{
                    m: 0,
                    pr: 1.2,
                    pl: 0.2,
                    py: 0.15,
                    borderRadius: '7px',
                    border: isSelected ? '1.5px solid #176FC1' : '1px solid #cbd5e1',
                    bgcolor: isSelected ? '#eff6ff' : '#ffffff',
                    flex: '1 1 auto',
                  }}
                />
              );
            })}
          </RadioGroup>
        </Box>

        {/* Option 1: Upload File (PDF) */}
        {(selectedType === 'upload' || Boolean(existingFileId)) && (
          <Box sx={{ mt: 'auto', mb: selectedType === 'remarks' || existingRemarks ? 1.2 : 0 }}>
            <FileUploadOrView
              appId={updateDetails?.[fileFieldName]}
              touched={touched}
              helperText={errors}
              canUpload={selectedType === 'upload'}
              disabled={selectedType !== 'upload'}
              isSubmitted={selectedType !== 'upload'}
              name={fileFieldName}
              label={fileLabel}
              value={values?.[fileFieldName]}
              setFieldValue={setFieldValue}
              setFieldTouched={setFieldTouched}
              required={required && selectedType === 'upload'}
              formClosed={formClosed}
            />
          </Box>
        )}

        {/* Option 2: Enter Remarks */}
        {(selectedType === 'remarks' || Boolean(existingRemarks)) && (
          <Box>
            <TextFieldLabel label={`${fileLabel} Remarks`} required={required && selectedType === 'remarks'} />
            {selectedType === 'remarks' ? (
              <TextField
                fullWidth
                multiline
                rows={2}
                size="small"
                name={remarksFieldName}
                placeholder={`Enter ${title.toLowerCase()} note...`}
                value={values?.[remarksFieldName] || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                error={Boolean(touched?.[remarksFieldName] && errors?.[remarksFieldName])}
                helperText={
                  touched?.[remarksFieldName] && errors?.[remarksFieldName]
                    ? errors[remarksFieldName]
                    : `${(values?.[remarksFieldName] || '').length}/1000`
                }
                inputProps={{ maxLength: 1000 }}
                sx={{
                  mt: 0.5,
                  bgcolor: '#ffffff',
                  '& .MuiOutlinedInput-root': { borderRadius: '8px' },
                }}
              />
            ) : (
              <Paper
                elevation={0}
                sx={{
                  mt: 0.5,
                  p: 1.2,
                  borderRadius: '8px',
                  bgcolor: '#ffffff',
                  border: '1px solid #cbd5e1',
                }}
              >
                <Typography variant="body2" color="#0f172a" sx={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>
                  {existingRemarks || 'No recommendation remarks entered.'}
                </Typography>
              </Paper>
            )}
          </Box>
        )}
      </Paper>
    </Grid>
  );
};

/**
 * Section 5: Compliance & Verification Documents
 */
export const MerchantDocumentsSection = ({
  formik,
  updateDetails,
  disabled,
  formClosed,
  isBO,
  isRO,
  isZO,
  isCO,
  approvedByCO,
  isAdminViewMode = false,
  hideHeader = false,
}) => {
  const { values, errors, touched, setFieldValue, setFieldTouched, handleBlur } = formik;
  const isExisting = Boolean(updateDetails?.applicationId);
  const roApproved = Boolean(updateDetails?.isReviewByRO);
  const zoApproved = Boolean(updateDetails?.isReviewByZO);
  const isRejected = (updateDetails?.status || '').toLowerCase().includes('reject') || Boolean(updateDetails?.reasonOfRejection);

  // Dynamic KYC Document Types options (preserves custom saved entries)
  const [kycTypeOptions, setKycTypeOptions] = useState(() => {
    const existing = values?.kycDocumentType
      ? values.kycDocumentType.split('|').map((s) => s.trim()).filter(Boolean)
      : updateDetails?.kycDocumentType
      ? updateDetails.kycDocumentType.split('|').map((s) => s.trim()).filter(Boolean)
      : [];
    return Array.from(new Set([...KYC_DOCUMENT_TYPES, ...existing]));
  });

  useEffect(() => {
    const raw = values?.kycDocumentType || updateDetails?.kycDocumentType;
    if (raw) {
      const parsed = typeof raw === 'string'
        ? raw.split('|').map((s) => s.trim()).filter(Boolean)
        : Array.isArray(raw)
        ? raw
        : [];
      if (parsed.length > 0) {
        setKycTypeOptions((prev) => Array.from(new Set([...prev, ...parsed])));
      }
    }
  }, [values?.kycDocumentType, updateDetails?.kycDocumentType]);

  // Selected KYC document types array
  const selectedKycTypes = values?.kycDocumentType
    ? Array.isArray(values.kycDocumentType)
      ? values.kycDocumentType
      : values.kycDocumentType.split('|').map((s) => s.trim()).filter(Boolean)
    : [];

  // Upload & Recommendation permissions per role:
  const canBOUpload = Boolean(isBO && !isExisting && !approvedByCO && !isRejected && !isAdminViewMode);
  const canROUpload = Boolean(isRO && !roApproved && !approvedByCO && !isRejected && !isAdminViewMode);
  const canZOUpload = Boolean(isZO && roApproved && !zoApproved && !approvedByCO && !isRejected && !isAdminViewMode);
  const canCOManageDocs = Boolean(isCO && !approvedByCO && !isRejected && !isAdminViewMode);
  const canEditKyc = canBOUpload || canCOManageDocs;

  return (
    <>
      {!hideHeader && (
        <FormSectionHeader
          icon={<FolderSharedRounded sx={{ fontSize: 18 }} />}
          title="4. Compliance & Verification Documents"
          subtitle="Upload PDF documents (max 5 MB each) and hierarchy recommendations."
        />
      )}

      <Grid item xs={12}>
        <Grid container spacing={2} alignItems="stretch">
          {/* ── 1. Customer Application (Compact 3-col card when editable, compact file card when read-only) ── */}
          {canEditKyc ? (
            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={(theme) => ({
                  p: 1.8,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderRadius: '10px',
                  border: `1px solid ${theme.palette.divider}`,
                  bgcolor: '#fafcff',
                  transition: 'border-color 0.2s ease',
                  '&:hover': { borderColor: alpha(theme.palette.primary.main, 0.5) },
                })}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                    <DescriptionRounded sx={{ fontSize: 17, color: 'primary.main' }} />
                    <Typography variant="subtitle2" fontWeight={700} color="text.primary" sx={{ fontSize: '0.86rem' }}>
                      Customer Application
                    </Typography>
                    <Chip
                      label="Required"
                      size="small"
                      sx={{
                        height: 19,
                        fontSize: '0.66rem',
                        fontWeight: 700,
                        bgcolor: '#fee2e2',
                        color: '#b91c1c',
                        border: '1px solid #fecaca',
                      }}
                    />
                  </Box>
                  <Tooltip title="Upload the signed Customer Application form in PDF format (max 5 MB)." arrow placement="top">
                    <IconButton size="small" sx={{ p: 0.2, color: '#176FC1' }} tabIndex={-1}>
                      <InfoOutlined sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Box sx={{ mt: 'auto' }}>
                  <FileUploadOrView
                    appId={updateDetails?.customerApplicationFile}
                    touched={touched}
                    helperText={errors}
                    canUpload={true}
                    disabled={false}
                    isSubmitted={false}
                    name="customerApplicationFile"
                    label="Customer Application"
                    value={values?.customerApplicationFile}
                    setFieldValue={setFieldValue}
                    required
                    formClosed={formClosed}
                  />
                </Box>
              </Paper>
            </Grid>
          ) : (
            <Grid item xs={12} sm={6} md={4}>
              <FileUploadOrView
                appId={updateDetails?.customerApplicationFile}
                touched={touched}
                helperText={errors}
                canUpload={false}
                disabled={true}
                isSubmitted={true}
                name="customerApplicationFile"
                label="Customer Application"
                value={values?.customerApplicationFile}
                setFieldValue={setFieldValue}
                required
                formClosed={formClosed}
              />
            </Grid>
          )}

          {/* ── 2. KYC Document & Document Types (Compact 3-col card when editable, compact file card when read-only) ── */}
          {canEditKyc ? (
            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={(theme) => ({
                  p: 1.8,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: '10px',
                  border: `1px solid ${theme.palette.divider}`,
                  bgcolor: '#fafcff',
                  transition: 'border-color 0.2s ease',
                  '&:hover': { borderColor: alpha(theme.palette.primary.main, 0.5) },
                })}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                    <BadgeRounded sx={{ fontSize: 17, color: 'primary.main' }} />
                    <Typography variant="subtitle2" fontWeight={700} color="text.primary" sx={{ fontSize: '0.86rem' }}>
                      KYC Document
                    </Typography>
                    <Chip
                      label="Required"
                      size="small"
                      sx={{
                        height: 19,
                        fontSize: '0.66rem',
                        fontWeight: 700,
                        bgcolor: '#fee2e2',
                        color: '#b91c1c',
                        border: '1px solid #fecaca',
                      }}
                    />
                  </Box>
                  <Tooltip title="Select all KYC document types included in your PDF (e.g. PAN, GST, COI), then upload the combined PDF below." arrow placement="top">
                    <IconButton size="small" sx={{ p: 0.2, color: '#176FC1' }} tabIndex={-1}>
                      <InfoOutlined sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                </Box>

                {/* Stacked full-width inside this card: Select KYC Document Type(s) above KYC Document upload */}
                <Box sx={{ mb: 1.2 }}>
                  <TextFieldLabel label="Select KYC Document Type(s)" required />
                  <Box sx={{ mt: 0.5 }}>
                    <AutocompleteDropdown
                      label=""
                      name="kycDocumentType"
                      multiple
                      limitTags={3}
                      creatable={true}
                      options={kycTypeOptions}
                      value={selectedKycTypes}
                      onNewOptionCreated={(newType) => {
                        setKycTypeOptions((prev) => Array.from(new Set([...prev, newType])));
                      }}
                      setFieldValue={(name, newValue) => {
                        setFieldValue(
                          'kycDocumentType',
                          Array.isArray(newValue) ? newValue.join('|') : newValue
                        );
                      }}
                      setFieldTouched={setFieldTouched}
                      handleBlur={handleBlur}
                      touched={touched}
                      errors={errors}
                      required
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px !important',
                        },
                        '& .MuiOutlinedInput-root.Mui-error': {
                          boxShadow: 'none !important',
                        },
                      }}
                    />
                  </Box>
                </Box>

                <Box sx={{ mt: 'auto' }}>
                  <FileUploadOrView
                    appId={updateDetails?.kycFile}
                    touched={touched}
                    helperText={errors}
                    canUpload={true}
                    disabled={false}
                    isSubmitted={false}
                    name="kycFile"
                    label="KYC Document"
                    value={values?.kycFile}
                    setFieldValue={setFieldValue}
                    required
                    formClosed={formClosed}
                  />
                </Box>
              </Paper>
            </Grid>
          ) : (
            <Grid item xs={12} sm={6} md={4}>
              <FileUploadOrView
                appId={updateDetails?.kycFile}
                touched={touched}
                helperText={errors}
                canUpload={false}
                disabled={true}
                isSubmitted={true}
                name="kycFile"
                label="KYC Document"
                value={values?.kycFile}
                setFieldValue={setFieldValue}
                required
                formClosed={formClosed}
              />
              {selectedKycTypes.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.7 }}>
                  {selectedKycTypes.map((docType) => (
                    <Chip
                      key={docType}
                      label={docType}
                      size="small"
                      sx={{
                        height: 20,
                        bgcolor: '#e0f2fe',
                        color: '#0369a1',
                        fontWeight: 700,
                        fontSize: '10px',
                        border: '1px solid #bae6fd',
                      }}
                    />
                  ))}
                </Box>
              )}
            </Grid>
          )}

          {/* ── 3. Branch Recommendation (BO) ── */}
          <RecommendationCard
            title="Branch Recommendation"
            officeBadge="BO"
            fileFieldName="brRecommendationFile"
            typeFieldName="brRecommendationType"
            remarksFieldName="brRecommendationRemarks"
            fileLabel="Branch Recommendation"
            updateDetails={updateDetails}
            formik={formik}
            canEdit={canBOUpload || canCOManageDocs}
            formClosed={formClosed}
            gridMd={4}
            required={true}
          />

          {/* ── 4. Region Recommendation (RO) ── */}
          {(isRO || isZO || isCO || Boolean(updateDetails?.rhRecommendationFile) || Boolean(updateDetails?.rhRecommendationRemarks)) && (
            <RecommendationCard
              title="Region Recommendation"
              officeBadge="RO"
              fileFieldName="rhRecommendationFile"
              typeFieldName="rhRecommendationType"
              remarksFieldName="rhRecommendationRemarks"
              fileLabel="Region Recommendation"
              updateDetails={updateDetails}
              formik={formik}
              canEdit={canROUpload || canCOManageDocs}
              formClosed={formClosed}
              gridMd={6}
            />
          )}

          {/* ── 5. Zone Recommendation (ZO) ── */}
          {(isZO || isCO || Boolean(updateDetails?.zhRecommendationFile) || Boolean(updateDetails?.zhRecommendationRemarks)) && (
            <RecommendationCard
              title="Zone Recommendation"
              officeBadge="ZO"
              fileFieldName="zhRecommendationFile"
              typeFieldName="zhRecommendationType"
              remarksFieldName="zhRecommendationRemarks"
              fileLabel="Zone Recommendation"
              updateDetails={updateDetails}
              formik={formik}
              canEdit={canZOUpload || canCOManageDocs}
              formClosed={formClosed}
              gridMd={6}
            />
          )}

          {/* ── 6. Customer Acceptance (View/Download only) ── */}
          {updateDetails?.customerAcceptanceFile && (
            <Grid item xs={12} sm={6} md={4}>
              <FileUploadOrView
                appId={updateDetails?.customerAcceptanceFile}
                touched={touched}
                helperText={errors}
                disabled={true}
                isSubmitted={true}
                canUpload={false}
                name="customerAcceptanceFile"
                label="Customer Acceptance"
                value={values?.customerAcceptanceFile}
                setFieldValue={setFieldValue}
                formClosed={formClosed}
              />
            </Grid>
          )}
        </Grid>
      </Grid>
    </>
  );
};

export default MerchantDocumentsSection;
