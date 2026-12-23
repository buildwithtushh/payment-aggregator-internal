import React, { useState, useEffect, useMemo } from 'react';
import {
  Alert,
  Box,
  Collapse,
  Grid,
  IconButton,
  Paper,
  Typography,
} from '@mui/material';
import {
  AccountBalanceRounded,
  AssessmentRounded,
  ContactMailRounded,
  ExpandMoreRounded,
  FolderSharedRounded,
} from '@mui/icons-material';
import FullScreenLoader from '&src/components/feedback/FullScreenLoader';
import { PAYMENT_PROJECTIONS } from '&src/constants/PaymentAggregratorConstant';
import useApplicationForm from '&src/hooks/useApplicationForm';
import { isUserAdmin } from '&src/utils';

import MerchantEntityProfileSection from '&src/features/payment-aggregator/MerchantEntityProfileSection';
import MerchantContactSection from '&src/features/payment-aggregator/MerchantContactSection';
import MerchantIntegrationSection from '&src/features/payment-aggregator/MerchantIntegrationSection';
import MerchantProjectionsSection from '&src/features/payment-aggregator/MerchantProjectionsSection';
import MerchantDocumentsSection from '&src/features/payment-aggregator/MerchantDocumentsSection';
import ApplicationFormActionButtons from '&src/features/payment-aggregator/ApplicationFormActionButtons';
import { getSecureItem, getSecureRawItem } from '&src/utils/secureStorage';

const footerCardSx = {
  p: { xs: 1.8, md: 2 },
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  bgcolor: '#ffffff',
  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
};

/**
 * Reusable expandable/collapsible card section for ApplicationForm.
 * Keeps child fields mounted (`unmountOnExit={false}`) so Formik state/validation stays intact.
 */
const CollapsibleSectionCard = ({ icon, title, subtitle, expanded, onToggle, children }) => (
  <Paper
    elevation={0}
    sx={{
      borderRadius: '12px',
      border: '1px solid #e2e8f0',
      bgcolor: '#ffffff',
      boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
      overflow: 'hidden',
      transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      '&:hover': {
        borderColor: '#cbd5e1',
      },
    }}
  >
    {/* Clickable Accordion Header */}
    <Box
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle();
        }
      }}
      sx={{
        px: { xs: 2, md: 2.5 },
        py: 1.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
        cursor: 'pointer',
        userSelect: 'none',
        bgcolor: expanded ? '#ffffff' : '#f8fafc',
        borderBottom: expanded ? '1px solid #e2e8f0' : 'none',
        transition: 'background-color 0.2s ease',
        '&:hover': {
          bgcolor: '#f1f5f9',
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, minWidth: 0 }}>
        <Box
          sx={(theme) => ({
            width: 32,
            height: 32,
            borderRadius: '8px',
            bgcolor: theme.palette.primary['50'] || '#eff6ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: theme.palette.primary.main,
            flexShrink: 0,
          })}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            fontWeight={800}
            color="primary.main"
            sx={{ fontSize: '0.94rem', lineHeight: 1.2 }}
          >
            {title}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontSize: '0.75rem', display: 'block', mt: 0.15 }}
          >
            {subtitle}
          </Typography>
        </Box>
      </Box>

      <IconButton
        size="small"
        aria-label={expanded ? `Collapse ${title}` : `Expand ${title}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        sx={{
          color: 'primary.main',
          bgcolor: '#eff6ff',
          border: '1px solid #dbeafe',
          borderRadius: '8px',
          transition: 'transform 0.25s ease, background-color 0.2s ease',
          transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          '&:hover': { bgcolor: '#dbeafe' },
        }}
      >
        <ExpandMoreRounded fontSize="small" />
      </IconButton>
    </Box>

    {/* Collapsible Content */}
    <Collapse in={expanded} unmountOnExit={false}>
      <Box sx={{ p: { xs: 2, md: 2.5 } }}>
        <Grid container spacing={1.8}>
          {children}
        </Grid>
      </Box>
    </Collapse>
  </Paper>
);

/**
 * Main Customer Application Form Component.
 * Arranged in 4 expandable/collapsible full-screen section cards.
 */
export const ApplicationForm = ({
  updateDetails,
  handleClose,
  formClosed,
  fetchAllApplications,
}) => {
  const {
    formik,
    isLoading,
    confirmDialogOpen,
    setConfirmDialogOpen,
    handleAction,
    reason,
    setReason,
    consentChecked,
    setConsentChecked,
  } = useApplicationForm({ updateDetails, handleClose, formClosed, fetchAllApplications });

  const { values, resetForm } = formik;

  const userDetails = useMemo(() => {
    try {
      return (getSecureItem('userDetails') || {});
    } catch {
      return {};
    }
  }, []);

  const isAdmin = isUserAdmin(userDetails);
  const currentRole = (getSecureRawItem('role') || userDetails?.role || userDetails?.LocationType || 'CO').toUpperCase();
  const isBO = currentRole === 'BO';
  const isRO = currentRole === 'RO';
  const isZO = currentRole === 'ZO';
  const isCO = currentRole === 'CO' || currentRole === 'ADMIN';
  const isCOViewOnly = isCO && !isAdmin && currentRole !== 'CO';

  const approvedByCO = Boolean(
    updateDetails?.isReviewByCO ||
    updateDetails?.status === 'APPROVED_BY_CO' ||
    updateDetails?.status === 'SANCTIONED' ||
    updateDetails?.status === 'ACCEPTED'
  );
  const normalizedStatus = String(updateDetails?.status || '').toLowerCase();
  const isSubmitted = Boolean(
    updateDetails?.isApplicationSubmittedBR ||
    updateDetails?.isReviewByRO ||
    updateDetails?.isReviewByZO ||
    updateDetails?.isReviewByCO ||
    updateDetails?.isQuoteAddedPA ||
    updateDetails?.isQuoteReviewCO ||
    updateDetails?.isQuoteAcceptRO ||
    updateDetails?.isQuoteAcceptReviewByCO ||
    updateDetails?.isFinalApproved ||
    /submit|review|approv|sanction|quote|accept|reject|final|po issued/.test(normalizedStatus)
  );
  const isExistingApp = Boolean(updateDetails?.applicationId || values?.applicationId);
  const isAdminViewMode = getSecureRawItem('adminViewMode') === 'true' || isCOViewOnly;

  // Once submitted, lock Sections 1-3 application fields for ALL roles (BO, RO, ZO, CO)
  const disabled = approvedByCO || isAdminViewMode || (isExistingApp && (isSubmitted || isRO || isZO));

  // Expand/collapse state: only Section 1 expanded initially for a clean progressive view
  const INITIAL_EXPANDED = {
    entity: true,
    contactPortal: false,
    projections: false,
    documents: false,
  };
  const [expandedSections, setExpandedSections] = useState(INITIAL_EXPANDED);

  useEffect(() => {
    if (formClosed) {
      setExpandedSections(INITIAL_EXPANDED);
    }
  }, [formClosed]);

  const toggleSection = (key) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Dynamic Projections Options State
  const [projectionOptions, setProjectionOptions] = useState(() => {
    const existing = values?.projection
      ? values.projection.split('|').filter(Boolean)
      : (updateDetails?.projection ? updateDetails.projection.split('|').filter(Boolean) : []);
    return Array.from(new Set([...PAYMENT_PROJECTIONS, ...existing]));
  });

  useEffect(() => {
    const raw = values?.projection || updateDetails?.projection;
    if (raw) {
      const parsed = typeof raw === 'string'
        ? raw.split('|').map((s) => s.trim()).filter(Boolean)
        : (Array.isArray(raw) ? raw : []);
      if (parsed.length > 0) {
        setProjectionOptions((prev) => Array.from(new Set([...prev, ...parsed])));
      }
    }
  }, [values?.projection, updateDetails?.projection]);

  return (
    <>
      <Box sx={{ width: '100%', maxWidth: '1400px', mx: 'auto', pb: 2 }}>
        <form onSubmit={formik.handleSubmit} noValidate>
          <Grid container spacing={2}>
            {/* Admin View Mode Notice Banner */}
            {isAdminViewMode && (
              <Grid item xs={12}>
                <Alert
                  severity="info"
                  sx={{
                    borderRadius: '10px',
                    bgcolor: '#eff6ff',
                    color: '#1e40af',
                    border: '1px solid #bfdbfe',
                    py: 0.6,
                  }}
                >
                  <strong>Admin View Mode (Read-Only Audit):</strong> You are reviewing this application in central admin view. Operational actions are restricted to designated office roles.
                </Alert>
              </Grid>
            )}

            {/* Submitted Read-Only Notice Banner */}
            {!isAdminViewMode && isExistingApp && isSubmitted && (
              <Grid item xs={12}>
                <Alert
                  severity="info"
                  sx={{
                    borderRadius: '10px',
                    bgcolor: '#f8fafc',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    py: 0.5,
                  }}
                >
                  <strong>Application Submitted (Read-Only):</strong> All application form fields are disabled and locked after submission.
                </Alert>
              </Grid>
            )}

            {/* Section 1: Customer & Entity Profile */}
            <Grid item xs={12}>
              <CollapsibleSectionCard
                icon={<AccountBalanceRounded sx={{ fontSize: 18 }} />}
                title="1. Customer & Entity Profile"
                subtitle="Customer onboarding type, institution name, account number, category, and operating address."
                expanded={expandedSections.entity}
                onToggle={() => toggleSection('entity')}
              >
                <MerchantEntityProfileSection
                  formik={formik}
                  disabled={disabled}
                  hideHeader
                />
              </CollapsibleSectionCard>
            </Grid>

            {/* Section 2: Contact & Web Portal Integration (Merged Contact + Web Portal) */}
            <Grid item xs={12}>
              <CollapsibleSectionCard
                icon={<ContactMailRounded sx={{ fontSize: 18 }} />}
                title="2. Contact & Web Portal Integration"
                subtitle="Official contact coordinates and website/app environment for Payment Gateway integration."
                expanded={expandedSections.contactPortal}
                onToggle={() => toggleSection('contactPortal')}
              >
                <MerchantContactSection
                  formik={formik}
                  disabled={disabled}
                  hideHeader
                  gridMd={4}
                />
                <MerchantIntegrationSection
                  formik={formik}
                  disabled={disabled}
                  hideHeader
                  gridMd={4}
                />
              </CollapsibleSectionCard>
            </Grid>

            {/* Section 3: Commercial Projections & Banking Business */}
            <Grid item xs={12}>
              <CollapsibleSectionCard
                icon={<AssessmentRounded sx={{ fontSize: 18 }} />}
                title="3. Commercial Projections & Banking Business"
                subtitle="Channel breakdown, expected transaction volumes, ticket sizes, and deposit relationship."
                expanded={expandedSections.projections}
                onToggle={() => toggleSection('projections')}
              >
                <MerchantProjectionsSection
                  formik={formik}
                  disabled={disabled}
                  projectionOptions={projectionOptions}
                  setProjectionOptions={setProjectionOptions}
                  hideHeader
                />
              </CollapsibleSectionCard>
            </Grid>

            {/* Section 4: Compliance & Verification Documents */}
            <Grid item xs={12}>
              <CollapsibleSectionCard
                icon={<FolderSharedRounded sx={{ fontSize: 18 }} />}
                title="4. Compliance & Verification Documents"
                subtitle="Upload PDF documents (max 5 MB each) and BO / RO / ZO hierarchy recommendations."
                expanded={expandedSections.documents}
                onToggle={() => toggleSection('documents')}
              >
                <MerchantDocumentsSection
                  formik={formik}
                  updateDetails={updateDetails}
                  disabled={disabled}
                  formClosed={formClosed}
                  isBO={isBO}
                  isRO={isRO}
                  isZO={isZO}
                  isCO={isCO}
                  approvedByCO={approvedByCO}
                  isAdminViewMode={isAdminViewMode}
                  hideHeader
                />
              </CollapsibleSectionCard>
            </Grid>

            {/* Workflow Status Alerts & Action Buttons Card */}
            <Grid item xs={12}>
              <Paper elevation={0} sx={footerCardSx}>
                <Grid container spacing={2} alignItems="center">
                  <ApplicationFormActionButtons
                    formik={formik}
                    updateDetails={updateDetails}
                    consentChecked={consentChecked}
                    setConsentChecked={setConsentChecked}
                    confirmDialogOpen={confirmDialogOpen}
                    setConfirmDialogOpen={setConfirmDialogOpen}
                    reason={reason}
                    setReason={setReason}
                    handleAction={handleAction}
                    isLoading={isLoading}
                    isBO={isBO}
                    isRO={isRO}
                    isZO={isZO}
                    isCO={isCO}
                    isCOViewOnly={isCOViewOnly || isAdminViewMode}
                    isExistingApp={isExistingApp}
                    resetForm={resetForm}
                  />
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        </form>
      </Box>

      {isLoading && <FullScreenLoader />}
    </>
  );
};

export default ApplicationForm;
