import { useState, useEffect, useCallback } from 'react';
import locationServices from '&src/services/locationServices';
import {
  getSecureItem,
  getSecureRawItem,
  setSecureItem,
  removeSecureItem,
  flushSecureStorage,
} from '&src/utils/secureStorage';

/**
 * Custom hook encapsulating the business logic for the Admin Role & Location Switcher.
 * Handles role changes, hierarchical location data fetching (Zone -> Region -> Branch),
 * validation, and encrypted session persistence.
 */
export const useAdminRoleSwitcher = ({ open, currentUser, onClose }) => {
  const [role, setRole] = useState(currentUser?.role || getSecureRawItem('role') || 'CO');
  const [validationError, setValidationError] = useState('');

  // Location master datasets from API
  const [zonesList, setZonesList] = useState([]);
  const [regionsList, setRegionsList] = useState([]);
  const [branchesList, setBranchesList] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(false);

  // Selected values (initially null to display "Select Zone", "Select Region", "Select Branch")
  const [selectedZone, setSelectedZone] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);

  // Fetch Zones from Location API
  const loadZones = useCallback(async () => {
    try {
      setLoadingLocations(true);
      const res = await locationServices.getZones();
      const data = res?.data?.data || res?.data || [];
      if (Array.isArray(data)) {
        setZonesList(data);
      } else {
        setZonesList([]);
      }
    } catch (e) {
      console.debug('Failed to fetch zones:', e);
      setZonesList([]);
    } finally {
      setLoadingLocations(false);
    }
  }, []);

  // Fetch Regions for a specific Zone
  const loadRegions = useCallback(async (zoneId) => {
    if (!zoneId) {
      setRegionsList([]);
      return;
    }
    try {
      setLoadingLocations(true);
      const res = await locationServices.getRegions(zoneId);
      const data = res?.data?.data || res?.data || [];
      if (Array.isArray(data)) {
        setRegionsList(data);
      } else {
        setRegionsList([]);
      }
    } catch (e) {
      console.debug('Failed to fetch regions:', e);
      setRegionsList([]);
    } finally {
      setLoadingLocations(false);
    }
  }, []);

  // Fetch Branches for a specific Zone + Region
  const loadBranches = useCallback(async (zoneId, regionId) => {
    if (!zoneId && !regionId) {
      setBranchesList([]);
      return;
    }
    try {
      setLoadingLocations(true);
      const res = await locationServices.getBranches(zoneId || null, regionId || null);
      const data = res?.data?.data || res?.data || [];
      if (Array.isArray(data)) {
        setBranchesList(data);
      } else {
        setBranchesList([]);
      }
    } catch (e) {
      console.debug('Failed to fetch branches:', e);
      setBranchesList([]);
    } finally {
      setLoadingLocations(false);
    }
  }, []);

  // Initial load when modal opens
  useEffect(() => {
    if (open) {
      const curRole = currentUser?.role || getSecureRawItem('role') || 'CO';
      setRole(curRole);
      setValidationError('');

      // Initially show unselected state ("Select Zone", "Select Region", "Select Branch")
      setSelectedZone(null);
      setSelectedRegion(null);
      setSelectedBranch(null);
      setRegionsList([]);
      setBranchesList([]);

      // Fetch zone list so options are immediately available for selection
      loadZones();
    }
  }, [open, currentUser, loadZones]);

  // Handle role card selection
  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setValidationError('');
    // Clear location selections when switching role so user selects fresh scope
    setSelectedZone(null);
    setSelectedRegion(null);
    setSelectedBranch(null);
    setRegionsList([]);
    setBranchesList([]);

    if (newRole !== 'CO' && zonesList.length === 0) {
      loadZones();
    }
  };

  // Handle Zone selection change
  const handleZoneChange = (newZone) => {
    setSelectedZone(newZone);
    setSelectedRegion(null);
    setSelectedBranch(null);
    setBranchesList([]);
    setValidationError('');

    const zId = newZone?.zoneId || (typeof newZone === 'string' ? newZone : null);
    if (zId) {
      loadRegions(zId);
    } else {
      setRegionsList([]);
    }
  };

  // Handle Region selection change
  const handleRegionChange = (newRegion) => {
    setSelectedRegion(newRegion);
    setSelectedBranch(null);
    setValidationError('');

    const zId = selectedZone?.zoneId || null;
    const rId = newRegion?.regionId || (typeof newRegion === 'string' ? newRegion : null);
    if (zId && rId) {
      loadBranches(zId, rId);
    } else {
      setBranchesList([]);
    }
  };

  /**
   * Updates selected branch state when either a master branch object or free text is entered.
   * @param {object|string} newBranch - Selected branch option or typed branch label.
   */
  const handleBranchChange = (newBranch) => {
    if (typeof newBranch === 'string') {
      setSelectedBranch({ branchId: '', branchName: newBranch });
    } else {
      setSelectedBranch(newBranch);
    }
    setValidationError('');
  };

  // Fallback Central Office identifiers read strictly from .env for CO view resets
  const defaultCoZoneId = String(import.meta.env.VITE_DEFAULT_CO_ZONE_ID || '');
  const defaultCoZoneName = String(import.meta.env.VITE_DEFAULT_CO_ZONE_NAME || 'Central Office');
  const defaultCoRegionId = String(import.meta.env.VITE_DEFAULT_CO_REGION_ID || '');
  const defaultCoRegionName = String(import.meta.env.VITE_DEFAULT_CO_REGION_NAME || 'Central Office');
  const defaultCoBranchId = String(import.meta.env.VITE_DEFAULT_CO_BRANCH_ID || '');
  const defaultCoBranchName = String(import.meta.env.VITE_DEFAULT_CO_BRANCH_NAME || 'CENTRAL OFFICE');

  /**
   * Captures the original authenticated user record before role simulation so
   * `canUserSwitchRole` and reset-to-default always retain the user's true PF ID.
   */
  const persistOriginalUserIfUnset = () => {
    try {
      if (!getSecureItem('originalUserDetails', { session: true, persist: true }) && currentUser) {
        setSecureItem('originalUserDetails', currentUser, { session: true, persist: true });
      }
    } catch {
      // ignore storage errors
    }
  };

  /**
   * Validates required hierarchy fields for CO/ZO/RO/BO, updates encrypted session/local storage
   * with the simulated office scope, and reloads the dashboard view.
   */
  const handleApply = async () => {
    if (role === 'ZO' && !selectedZone) {
      setValidationError('Please select a Zone to continue.');
      return;
    }
    if (role === 'RO') {
      if (!selectedZone) {
        setValidationError('Please select a Zone first.');
        return;
      }
      if (!selectedRegion) {
        setValidationError('Please select a Region to continue.');
        return;
      }
    }
    if (role === 'BO') {
      if (!selectedZone) {
        setValidationError('Please select a Zone first.');
        return;
      }
      if (!selectedRegion) {
        setValidationError('Please select a Region first.');
        return;
      }
      if (!selectedBranch) {
        setValidationError('Please enter or select a Branch to continue.');
        return;
      }
    }

    persistOriginalUserIfUnset();

    const zId = role === 'CO' ? defaultCoZoneId : (selectedZone?.zoneId || defaultCoZoneId);
    const zName = role === 'CO' ? defaultCoZoneName : (selectedZone?.zoneName || (typeof selectedZone === 'string' ? selectedZone : defaultCoZoneName));

    const rId = role === 'CO' || role === 'ZO' ? (role === 'CO' ? defaultCoRegionId : '') : (selectedRegion?.regionId || defaultCoRegionId);
    const rName = role === 'CO' || role === 'ZO' ? (role === 'CO' ? defaultCoRegionName : '') : (selectedRegion?.regionName || (typeof selectedRegion === 'string' ? selectedRegion : ''));

    const bId = role === 'BO' ? (selectedBranch?.branchId || '') : (role === 'CO' ? defaultCoBranchId : '');
    const bName = role === 'BO' ? (selectedBranch?.branchName || (typeof selectedBranch === 'string' ? selectedBranch : '')) : (role === 'CO' ? defaultCoBranchName : '');

    const updated = {
      ...currentUser,
      role,
      locationType: role,
      zoneId: zId,
      zoneName: zName,
      Zone_Name: zName,
      regionId: rId,
      regionName: rName,
      Region_Name: rName,
      branchId: bId,
      branchName: bName,
      Branch_Name: bName,
    };

    setSecureItem('role', role, { session: true, persist: true });
    if (role === 'RO' || role === 'ZO' || role === 'BO') {
      setSecureItem('simulatedRegion', rName || zName, { session: true, persist: false });
      setSecureItem('adminViewMode', 'true', { session: true, persist: false });
    } else {
      removeSecureItem('simulatedRegion', { session: true, persist: false });
      removeSecureItem('adminViewMode', { session: true, persist: false });
    }

    setSecureItem('userDetails', updated, { session: true, persist: true });
    await flushSecureStorage();
    window.dispatchEvent(new Event('user-session-changed'));
    window.dispatchEvent(new Event('storage'));
    if (onClose) onClose();
    window.location.reload();
  };

  /**
   * Restores the original Central Office session profile saved prior to role switching.
   */
  const handleResetToDefault = async () => {
    const originalUser = getSecureItem('originalUserDetails', { session: true, persist: true });
    const baseUser = (originalUser && typeof originalUser === 'object' ? originalUser : null) || currentUser || {};
    const defaultProfile = {
      ...baseUser,
      role: 'CO',
      locationType: 'CO',
      zoneId: baseUser.zoneId ?? defaultCoZoneId,
      zoneName: baseUser.zoneName || baseUser.Zone_Name || defaultCoZoneName,
      Zone_Name: baseUser.Zone_Name || baseUser.zoneName || defaultCoZoneName,
      regionId: baseUser.regionId ?? defaultCoRegionId,
      regionName: baseUser.regionName || baseUser.Region_Name || defaultCoRegionName,
      Region_Name: baseUser.Region_Name || baseUser.regionName || defaultCoRegionName,
      branchId: baseUser.branchId ?? defaultCoBranchId,
      branchName: baseUser.branchName || baseUser.Branch_Name || defaultCoBranchName,
      Branch_Name: baseUser.Branch_Name || baseUser.branchName || defaultCoBranchName,
    };
    setSecureItem('role', 'CO', { session: true, persist: true });
    removeSecureItem('simulatedRegion', { session: true, persist: false });
    removeSecureItem('adminViewMode', { session: true, persist: false });
    setSecureItem('userDetails', defaultProfile, { session: true, persist: true });
    await flushSecureStorage();
    window.dispatchEvent(new Event('user-session-changed'));
    window.dispatchEvent(new Event('storage'));
    if (onClose) onClose();
    window.location.reload();
  };

  const selectedZoneLabel = selectedZone?.zoneName || (typeof selectedZone === 'string' ? selectedZone : '');
  const selectedRegionLabel = selectedRegion?.regionName || (typeof selectedRegion === 'string' ? selectedRegion : '');
  const selectedBranchLabel = selectedBranch?.branchName || (typeof selectedBranch === 'string' ? selectedBranch : '');

  return {
    role,
    validationError,
    zonesList,
    regionsList,
    branchesList,
    loadingLocations,
    selectedZone,
    selectedRegion,
    selectedBranch,
    selectedZoneLabel,
    selectedRegionLabel,
    selectedBranchLabel,
    handleRoleChange,
    handleZoneChange,
    handleRegionChange,
    handleBranchChange,
    handleApply,
    handleResetToDefault,
  };
};

export default useAdminRoleSwitcher;
