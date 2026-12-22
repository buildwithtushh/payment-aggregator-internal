import React from 'react';
import {
  Grid,
  Alert,
  Box,
  FormControlLabel,
  Checkbox,
  Button,
  Tooltip,
  IconButton,
} from '@mui/material';
import { InfoOutlined } from '@mui/icons-material';
import ConfirmationDialogWithReason from '&src/components/Dialog/ConfirmationDialogWithReason';
import { CONSENT_TEXT, CONSENT_TEXT_FOR_BR } from '&src/constants/PaymentAggregratorConstant';

/**
 * Workflow status alert messages, consent checkbox (with hover info icon), and compact role-based Action Buttons.
 */
export const ApplicationFormActionButtons = ({
  formik,
  updateDetails,
  consentChecked,
  setConsentChecked,
  confirmDialogOpen,
  setConfirmDialogOpen,
  reason,
  setReason,
  handleAction,
  isLoading,
  isBO,
  isRO,
  isZO,
  isCO,
  isCOViewOnly,
  isExistingApp,
  resetForm,
}) => {
  const { values } = formik;
  const isRejected = (updateDetails?.status || '').toLowerCase().includes('reject') || Boolean(updateDetails?.reasonOfRejection);
  const roApproved = Boolean(updateDetails?.isReviewByRO);
  const zoApproved = Boolean(updateDetails?.isReviewByZO);
  const coApproved = Boolean(updateDetails?.isReviewByCO);

  const canROAct = isRO && !roApproved;
  const canZOAct = isZO && roApproved && !zoApproved;
  const canCOAct = isCO && roApproved && !coApproved;
  const canReviewAction = isExistingApp && !coApproved && !isRejected && (canROAct || canZOAct || canCOAct);
  const showActionControls = !isCOViewOnly && (!isExistingApp || canReviewAction);

  return (
    <>
      {/* ── Status Alerts ── */}
      {isRejected && (
        <Grid item xs={12}>
          <Alert severity="error" sx={{ py: 0.6, fontWeight: 600, borderRadius: '8px' }}>
            This application has been rejected. Reason: {updateDetails?.reasonOfRejection || 'Rejected during review'}
          </Alert>
        </Grid>
      )}

      {isExistingApp && !isRejected && (
        <>
          {isBO && (
            <Grid item xs={12}>
              <Alert severity="info" sx={{ py: 0.6, fontWeight: 600, borderRadius: '8px' }}>
                {roApproved || coApproved
                  ? "Application has been submitted and is under administrative review."
                  : "Application has been submitted and is currently under review."}
              </Alert>
            </Grid>
          )}

          {isRO && (
            <Grid item xs={12}>
              {roApproved ? (
                <Alert severity="success" sx={{ py: 0.6, fontWeight: 600, borderRadius: '8px' }}>
                  Application has been reviewed and recommended by Regional Office (RO).
                </Alert>
              ) : (
                <Alert severity="info" sx={{ py: 0.6, fontWeight: 600, borderRadius: '8px' }}>
                  Please review the application and compliance documents to proceed with recommendation or rejection.
                </Alert>
              )}
            </Grid>
          )}

          {isZO && (
            <Grid item xs={12}>
              {zoApproved ? (
                <Alert severity="success" sx={{ py: 0.6, fontWeight: 600, borderRadius: '8px' }}>
                  Application has been reviewed and recommended by Zonal Office (ZO).
                </Alert>
              ) : !roApproved ? (
                <Alert severity="info" sx={{ py: 0.6, fontWeight: 600, borderRadius: '8px' }}>
                  Pending Regional Office (RO) review and recommendation before Zonal Office action.
                </Alert>
              ) : (
                <Alert severity="info" sx={{ py: 0.6, fontWeight: 600, borderRadius: '8px' }}>
                  Please review the application and compliance documents to proceed with recommendation or rejection.
                </Alert>
              )}
            </Grid>
          )}

          {isCO && (
            <Grid item xs={12}>
              {coApproved ? (
                <Alert severity="success" sx={{ py: 0.6, fontWeight: 600, borderRadius: '8px' }}>
                  Application has been sanctioned and approved by Central Office (CO).
                </Alert>
              ) : !roApproved ? (
                <Alert severity="info" sx={{ py: 0.6, fontWeight: 600, borderRadius: '8px' }}>
                  Pending Regional Office (RO) review and recommendation before Central Office sanction.
                </Alert>
              ) : (
                <Alert severity="info" sx={{ py: 0.6, fontWeight: 600, borderRadius: '8px' }}>
                  Please review the application details, aggregator quotations, and commercial terms to proceed with evaluation and sanction.
                </Alert>
              )}
            </Grid>
          )}
        </>
      )}

      {isCOViewOnly && (
        <Grid item xs={12}>
          <Alert severity="info" sx={{ borderRadius: '8px', bgcolor: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe', py: 0.6 }}>
            <strong>View-Only Inspection Mode:</strong> You are reviewing this application in read-only mode. Approval, rejection, and submission actions are restricted to Central Office Admin.
          </Alert>
        </Grid>
      )}

      {/* ── Single-Row Footer Bar: Consent + Info Icon (Left) | Action Buttons (Right) ── */}
      {showActionControls && (
        <>
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <FormControlLabel
                sx={{ m: 0 }}
                control={
                  <Checkbox
                    size="small"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                  />
                }
                label={
                  <span style={{ fontSize: '0.84rem', fontWeight: 500 }}>
                    {isBO || !isExistingApp ? CONSENT_TEXT_FOR_BR : CONSENT_TEXT}
                  </span>
                }
              />
              {(isBO || !isExistingApp) && (
                <Tooltip
                  title="Note: Please review all information carefully before submitting. This action is irreversible."
                  arrow
                  placement="top"
                >
                  <IconButton size="small" sx={{ p: 0.3, color: '#176FC1' }} tabIndex={-1}>
                    <InfoOutlined sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          </Grid>

          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'stretch', md: 'flex-end' }, gap: 1.5 }}>
              {!isExistingApp || isBO ? (
                <Button
                  type="button"
                  variant="outlined"
                  onClick={() => resetForm()}
                  sx={{ minWidth: 120, flex: { xs: 1, md: 'none' }, height: 38, borderRadius: '8px', fontWeight: 700 }}
                >
                  Reset
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => setConfirmDialogOpen(true)}
                  disabled={!consentChecked}
                  sx={{ minWidth: 120, flex: { xs: 1, md: 'none' }, height: 38, borderRadius: '8px', fontWeight: 700 }}
                >
                  Reject
                </Button>
              )}

              {!isExistingApp || isBO ? (
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={!consentChecked || Boolean(updateDetails?.isReviewByCO)}
                  sx={{ minWidth: 140, flex: { xs: 1, md: 'none' }, height: 38, borderRadius: '8px', fontWeight: 700 }}
                >
                  Submit
                </Button>
              ) : (
                <Button
                  variant="contained"
                  color="success"
                  onClick={() => handleAction(values, 'approve')}
                  disabled={!consentChecked}
                  sx={{ minWidth: 140, flex: { xs: 1, md: 'none' }, height: 38, borderRadius: '8px', fontWeight: 700 }}
                >
                  Approve
                </Button>
              )}
            </Box>
          </Grid>
        </>
      )}

      {/* Rejection Confirmation Reason Modal */}
      <ConfirmationDialogWithReason
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        onConfirm={(reasonText) => handleAction(values, 'reject', reasonText)}
        reason={reason}
        setReason={setReason}
        isLoading={isLoading}
      />
    </>
  );
};

export default ApplicationFormActionButtons;
