import { calculateTTT } from '../utils/triageLogic';

const handleLocationChange = (coords) => {
    // hospitalsData is your list of 20 hospitals from your DB
    const recommendations = hospitalsData.map(hospital => ({
        ...hospital,
        metrics: calculateTTT(coords, hospital)
    }));

    // Sort by Total Time to Treatment
    const sorted = recommendations.sort((a, b) => a.metrics.totalTime - b.metrics.totalTime);
    
    // Set this sorted list to your UI state
    setRecommendedHospitals(sorted);
};