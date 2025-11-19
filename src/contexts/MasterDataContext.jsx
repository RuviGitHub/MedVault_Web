import { createContext, useContext, useState, useEffect } from 'react';
import { masterDataAPI } from '../api/auth';

const MasterDataContext = createContext(null);

export const MasterDataProvider = ({ children }) => {
  const [masterData, setMasterData] = useState({
    genders: [],
    blood_types: [],
    exercise_levels: [],
    smoking_statuses: [],
    alcohol_consumptions: [],
    countries: [],
    states: [],
    cities: [],
    document_types: [],
    medical_specialties: [],
    relationship_types: [],
  });
  const [loading, setLoading] = useState(false);
  const [lastFetched, setLastFetched] = useState(null);
  const [error, setError] = useState(null);

  // Cache duration: 24 hours
  const CACHE_DURATION = 24 * 60 * 60 * 1000;

  const shouldRefreshData = () => {
    if (!lastFetched) return true;
    return Date.now() - lastFetched > CACHE_DURATION;
  };

  const fetchMasterData = async (forceRefresh = false) => {
    if (!forceRefresh && !shouldRefreshData()) {
      return; // Use cached data
    }

    try {
      setLoading(true);
      setError(null);

      const response = await masterDataAPI.getAllMasterData();

      if (response.success && response.data) {
        setMasterData(response.data);
        setLastFetched(Date.now());

        // Store in localStorage for persistence
        localStorage.setItem('masterData', JSON.stringify(response.data));
        localStorage.setItem('masterDataTimestamp', Date.now().toString());
      }
    } catch (error) {
      console.error('Failed to fetch master data:', error);
      setError(error.message || 'Failed to fetch reference data');

      // Try to load from localStorage if API fails
      const cachedData = localStorage.getItem('masterData');
      const cachedTimestamp = localStorage.getItem('masterDataTimestamp');

      if (cachedData && cachedTimestamp) {
        const timestamp = parseInt(cachedTimestamp);
        if (Date.now() - timestamp < CACHE_DURATION * 2) { // Allow stale data for 48 hours
          setMasterData(JSON.parse(cachedData));
          setLastFetched(timestamp);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Load cached data on initialization
  useEffect(() => {
    const cachedData = localStorage.getItem('masterData');
    const cachedTimestamp = localStorage.getItem('masterDataTimestamp');

    if (cachedData && cachedTimestamp) {
      const timestamp = parseInt(cachedTimestamp);
      setMasterData(JSON.parse(cachedData));
      setLastFetched(timestamp);
    }

    // Always try to fetch fresh data in background
    fetchMasterData();
  }, []);

  // Helper function to get specific master data type
  const getMasterDataByType = (type) => {
    return masterData[type] || [];
  };

  // Helper function to get master data options for dropdowns
  const getOptions = (type, valueField = 'id', labelField = 'name') => {
    const data = getMasterDataByType(type);
    return data.map(item => ({
      value: item[valueField],
      label: item[labelField],
      ...item // Include all original data
    }));
  };

  // Helper function to get label by value
  const getLabel = (type, value, valueField = 'id', labelField = 'name') => {
    const data = getMasterDataByType(type);
    const item = data.find(item => item[valueField] === value);
    return item ? item[labelField] : value;
  };

  // Helper function to refresh specific master data type
  const refreshMasterDataType = async (type) => {
    try {
      setLoading(true);
      const response = await masterDataAPI.getMasterData(type);

      if (response.success && response.data) {
        setMasterData(prev => ({
          ...prev,
          [type]: response.data
        }));

        // Update localStorage
        const updatedMasterData = {
          ...masterData,
          [type]: response.data
        };
        localStorage.setItem('masterData', JSON.stringify(updatedMasterData));
        localStorage.setItem('masterDataTimestamp', Date.now().toString());
      }
    } catch (error) {
      console.error(`Failed to fetch ${type} data:`, error);
      setError(`Failed to fetch ${type} data`);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    // Data
    masterData,
    loading,
    error,
    lastFetched,

    // Actions
    fetchMasterData,
    refreshMasterDataType,

    // Helpers
    getMasterDataByType,
    getOptions,
    getLabel,

    // Specific getters for common data types
    genders: getMasterDataByType('genders'),
    bloodTypes: getMasterDataByType('blood_types'),
    exerciseLevels: getMasterDataByType('exercise_levels'),
    smokingStatuses: getMasterDataByType('smoking_statuses'),
    alcoholConsumptions: getMasterDataByType('alcohol_consumptions'),
    countries: getMasterDataByType('countries'),
    states: getMasterDataByType('states'),
    cities: getMasterDataByType('cities'),
    documentTypes: getMasterDataByType('document_types'),
    medicalSpecialties: getMasterDataByType('medical_specialties'),
    relationshipTypes: getMasterDataByType('relationship_types'),

    // Option getters for forms
    getGenderOptions: () => getOptions('genders'),
    getBloodTypeOptions: () => getOptions('blood_types'),
    getExerciseLevelOptions: () => getOptions('exercise_levels'),
    getSmokingStatusOptions: () => getOptions('smoking_statuses'),
    getAlcoholConsumptionOptions: () => getOptions('alcohol_consumptions'),
    getCountryOptions: () => getOptions('countries'),
    getStateOptions: () => getOptions('states'),
    getCityOptions: () => getOptions('cities'),
    getDocumentTypeOptions: () => getOptions('document_types'),
    getMedicalSpecialtyOptions: () => getOptions('medical_specialties'),
    getRelationshipTypeOptions: () => getOptions('relationship_types'),
  };

  return (
    <MasterDataContext.Provider value={value}>
      {children}
    </MasterDataContext.Provider>
  );
};

export const useMasterData = () => {
  const context = useContext(MasterDataContext);
  if (!context) {
    throw new Error('useMasterData must be used within MasterDataProvider');
  }
  return context;
};

export default MasterDataContext;
