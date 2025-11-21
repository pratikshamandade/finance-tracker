import React, { createContext, useState, useContext, useEffect } from 'react';

const NetWorthContext = createContext();

export const useNetWorth = () => {
  const context = useContext(NetWorthContext);
  if (!context) {
    throw new Error('useNetWorth must be used within a NetWorthProvider');
  }
  return context;
};

export const NetWorthProvider = ({ children }) => {
  const [assets, setAssets] = useState([]);
  const [liabilities, setLiabilities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load from localStorage
  useEffect(() => {
    const savedAssets = localStorage.getItem('netWorthAssets');
    const savedLiabilities = localStorage.getItem('netWorthLiabilities');
    
    if (savedAssets) setAssets(JSON.parse(savedAssets));
    if (savedLiabilities) setLiabilities(JSON.parse(savedLiabilities));
    setLoading(false);
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('netWorthAssets', JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem('netWorthLiabilities', JSON.stringify(liabilities));
  }, [liabilities]);

  // Asset management
  const addAsset = (asset) => {
    const newAsset = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      ...asset
    };
    setAssets(prev => [...prev, newAsset]);
  };

  const updateAsset = (id, updates) => {
    setAssets(prev => prev.map(asset => 
      asset.id === id ? { ...asset, ...updates, updatedAt: new Date().toISOString() } : asset
    ));
  };

  const deleteAsset = (id) => {
    setAssets(prev => prev.filter(asset => asset.id !== id));
  };

  // Liability management
  const addLiability = (liability) => {
    const newLiability = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      ...liability
    };
    setLiabilities(prev => [...prev, newLiability]);
  };

  const updateLiability = (id, updates) => {
    setLiabilities(prev => prev.map(liability => 
      liability.id === id ? { ...liability, ...updates, updatedAt: new Date().toISOString() } : liability
    ));
  };

  const deleteLiability = (id) => {
    setLiabilities(prev => prev.filter(liability => liability.id !== id));
  };

  // Calculations
  const totalAssets = assets.reduce((sum, asset) => sum + parseFloat(asset.amount || 0), 0);
  const totalLiabilities = liabilities.reduce((sum, liability) => sum + parseFloat(liability.amount || 0), 0);
  const netWorth = totalAssets - totalLiabilities;

  // Net worth history (simplified - in real app, you'd track this over time)
  const netWorthHistory = [
    { month: 'Jan', netWorth: netWorth * 0.8 },
    { month: 'Feb', netWorth: netWorth * 0.9 },
    { month: 'Mar', netWorth: netWorth },
  ];

  const value = {
    assets,
    liabilities,
    addAsset,
    updateAsset,
    deleteAsset,
    addLiability,
    updateLiability,
    deleteLiability,
    totalAssets,
    totalLiabilities,
    netWorth,
    netWorthHistory,
    loading
  };

  return (
    <NetWorthContext.Provider value={value}>
      {children}
    </NetWorthContext.Provider>
  );
};