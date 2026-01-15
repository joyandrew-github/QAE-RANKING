import React, { useState, useEffect } from 'react';
import { Calendar, Settings, Save, X, Plus, Trash2 } from 'lucide-react';

const Configuration = () => {
  const [applicationDates, setApplicationDates] = useState({
    openDate: '2025-01-15',
    closeDate: '2025-06-30'
  });
  const [datesLoading, setDatesLoading] = useState(false);

  const [paymentConfig, setPaymentConfig] = useState({
    upiId: '',
    amount: ''
  });

  // Single academic year input and saved display
  const [yearConfig, setYearConfig] = useState({ year: '' });
  const [savedYearConfig, setSavedYearConfig] = useState(null);

  const [yearConfigs, setYearConfigs] = useState([
    { id: 1, year: 2024 },
    { id: 2, year: 2025 }
  ]);

  const [newYear, setNewYear] = useState({
    year: new Date().getFullYear() + 1
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteYearId, setDeleteYearId] = useState(null);
  const [editingConfig, setEditingConfig] = useState(null);

  // Prefill existing payment config from server
  useEffect(() => {
    const fetchPaymentConfig = async () => {
      try {
        const token = localStorage.getItem('admin_token');
        const res = await fetch('http://localhost:5000/api/payment/config', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data && (data.upiId || data.amount)) {
          setPaymentConfig({
            upiId: data.upiId || '',
            amount: String(data.amount ?? '')
          });
        }
      } catch (e) {
        // ignore prefill errors
      }
    };
    fetchPaymentConfig();
  }, []);

  // Prefill existing academic year from server
  useEffect(() => {
    const fetchYear = async () => {
      try {
        const token = localStorage.getItem('admin_token');
        const res = await fetch('http://localhost:5000/api/config/year', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        setSavedYearConfig(data);
        if (data?.currentYear) {
          setYearConfig({ year: String(data.currentYear) });
        }
      } catch (_) {
        // ignore
      }
    };
    fetchYear();
  }, []);

  // Prefill Application Dates for current saved year
  useEffect(() => {
    const fetchDates = async () => {
      try {
        const token = localStorage.getItem('admin_token');
        const currentYear = savedYearConfig?.currentYear || (yearConfig.year ? parseInt(yearConfig.year) : null);
        if (!currentYear) return;
        const res = await fetch(`http://localhost:5000/api/date-config/dates/${currentYear}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.startDate || data.endDate) {
          setApplicationDates({
            openDate: data.startDate ? data.startDate.substring(0, 10) : applicationDates.openDate,
            closeDate: data.endDate ? data.endDate.substring(0, 10) : applicationDates.closeDate
          });
        }
      } catch (_) {
        // ignore
      }
    };
    fetchDates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedYearConfig, yearConfig.year]);

  const handleDateChange = (field, value) => {
    setApplicationDates(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePaymentChange = (field, value) => {
    setPaymentConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleYearChange = (field, value) => {
    setYearConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveYear = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/config/years', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentYear: parseInt(yearConfig.year) })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || 'Failed to save year configuration');
        return;
      }
      setSavedYearConfig(data.yearConfig || null);
      alert('Year configuration saved successfully');
    } catch (e) {
      alert('Network error while saving year configuration');
    }
  };

  const handleAddYear = () => {
    if (newYear.year) {
      setYearConfigs(prev => [...prev, {
        id: Date.now(),
        year: newYear.year
      }]);
      setNewYear({
        year: new Date().getFullYear() + 1
      });
      setShowAddModal(false);
    }
  };

  const handleDeleteYear = (id) => {
    setDeleteYearId(id);
    setShowDeleteModal(true);
  };

  const confirmDeleteYear = () => {
    setYearConfigs(prev => prev.filter(config => config.id !== deleteYearId));
    setShowDeleteModal(false);
    setDeleteYearId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5">
      <div className="max-w-8xl mx-auto">
        
        {/* Application Dates Section */}
        <div className="bg-white rounded-xl shadow-md p-8 border border-slate-200 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="text-teal-600" size={28} />
            <h2 className="text-2xl font-bold text-slate-900">Application Dates</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Open Date */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Application Open Date
              </label>
              <input
                type="date"
                value={applicationDates.openDate}
                onChange={(e) => handleDateChange('openDate', e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              <p className="text-sm text-slate-600 mt-2">
                Applications will open on <span className="font-semibold text-slate-900">{new Date(applicationDates.openDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </p>
            </div>

            {/* Close Date */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Application Close Date
              </label>
              <input
                type="date"
                value={applicationDates.closeDate}
                onChange={(e) => handleDateChange('closeDate', e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              <p className="text-sm text-slate-600 mt-2">
                Applications will close on <span className="font-semibold text-slate-900">{new Date(applicationDates.closeDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-teal-50 border border-teal-200 rounded-lg">
            <p className="text-sm text-teal-900">
              <span className="font-semibold">Application Duration:</span> {Math.ceil((new Date(applicationDates.closeDate) - new Date(applicationDates.openDate)) / (1000 * 60 * 60 * 24))} days
            </p>
          </div>

          <button
            onClick={async () => {
              try {
                const token = localStorage.getItem('admin_token');
                const currentYear = savedYearConfig?.currentYear || (yearConfig.year ? parseInt(yearConfig.year) : null);
                if (!currentYear) {
                  alert('Please set Academic Year first');
                  return;
                }
                const startDate = new Date(applicationDates.openDate);
                const endDate = new Date(applicationDates.closeDate);
                if (!(applicationDates.openDate && applicationDates.closeDate) || isNaN(startDate) || isNaN(endDate) || startDate >= endDate) {
                  alert('Please enter valid start and end dates (start must be before end)');
                  return;
                }
                setDatesLoading(true);
                const res = await fetch('http://localhost:5000/api/date-config/set-dates', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                  },
                  body: JSON.stringify({
                    year: currentYear,
                    startDate: new Date(applicationDates.openDate).toISOString(),
                    endDate: new Date(applicationDates.closeDate).toISOString()
                  })
                });
                if (!res.ok) {
                  const data = await res.json().catch(() => ({}));
                  alert(data.error || 'Failed to save application dates');
                  return;
                }
                alert('Application dates saved');
              } catch (e) {
                alert('Network error while saving application dates');
              } finally {
                setDatesLoading(false);
              }
            }}
            disabled={datesLoading}
            className="mt-6 flex items-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-500 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-shadow font-semibold disabled:opacity-60"
          >
            <Save size={20} />
            {datesLoading ? 'Saving...' : 'Save Application Dates'}
          </button>
        </div>

        {/* Payment Configuration Section */}
        <div className="bg-white rounded-xl shadow-md p-8 border border-slate-200 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Settings className="text-teal-600" size={28} />
            <h2 className="text-2xl font-bold text-slate-900">Payment Configuration</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* UPI ID */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                UPI ID
              </label>
              <input
                type="text"
                value={paymentConfig.upiId}
                onChange={(e) => handlePaymentChange('upiId', e.target.value)}
                placeholder="example@upi"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              <p className="text-sm text-slate-600 mt-2">
                Enter the UPI ID for payment collection
              </p>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Amount (₹)
              </label>
              <input
                type="number"
                value={paymentConfig.amount}
                onChange={(e) => handlePaymentChange('amount', e.target.value)}
                placeholder="0"
                min="0"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              <p className="text-sm text-slate-600 mt-2">
                Application fee amount in Indian Rupees
              </p>
            </div>
          </div>

          {paymentConfig.upiId && paymentConfig.amount && (
            <div className="mt-6 p-4 bg-teal-50 border border-teal-200 rounded-lg">
              <p className="text-sm text-teal-900">
                <span className="font-semibold">Payment Summary:</span> ₹{paymentConfig.amount} will be collected via UPI ID: {paymentConfig.upiId}
              </p>
            </div>
          )}

          <button
            onClick={async () => {
              try {
                const token = localStorage.getItem('admin_token');
                const res = await fetch('http://localhost:5000/api/payment/config', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                  },
                  body: JSON.stringify({
                    upiId: paymentConfig.upiId,
                    amount: Number(paymentConfig.amount)
                  })
                });
                if (!res.ok) {
                  alert('Failed to save payment configuration');
                  return;
                }
                alert('Payment configuration saved');
              } catch (e) {
                alert('Network error while saving payment configuration');
              }
            }}
            className="mt-6 flex items-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-500 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-shadow font-semibold"
          >
            <Save size={20} />
            Save Payment Configuration
          </button>
        </div>

        {/* Academic Year Configuration Section */}
        <div className="bg-white rounded-xl shadow-md p-8 border border-slate-200 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="text-teal-600" size={28} />
            <h2 className="text-2xl font-bold text-slate-900">Academic Year Configuration</h2>
          </div>

          {/* Year Input */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Academic Year
              </label>
              <input
                type="number"
                value={yearConfig.year}
                onChange={(e) => handleYearChange('year', e.target.value)}
                placeholder="Enter year (e.g., 2025)"
                min="2000"
                max="2100"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              <p className="text-sm text-slate-600 mt-2">
                Enter the academic year for submissions
              </p>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveYear}
            disabled={!yearConfig.year}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all
              ${yearConfig.year 
                ? 'bg-gradient-to-r from-teal-600 to-cyan-500 text-white hover:shadow-lg' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            <Save size={20} />
            Save Year Configuration
          </button>

          {/* Preview */}
          {yearConfig.year && (
            <div className="mt-4 p-4 bg-teal-50 border border-teal-200 rounded-lg">
              <p className="text-sm text-teal-900">
                <span className="font-semibold">Preview:</span> Academic year {yearConfig.year} will be added
              </p>
            </div>
          )}

          {/* Saved Year */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Saved Year</h3>
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-lg font-semibold text-slate-900">
                {savedYearConfig?.currentYear ? savedYearConfig.currentYear : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Add Year Modal */}
        {showAddModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.3)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}>
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-900">Add New Academic Year</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X size={24} className="text-slate-600" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Submission Year
                  </label>
                  <input
                    type="number"
                    value={newYear.year}
                    onChange={(e) => setNewYear(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-900 rounded-lg hover:bg-slate-50 transition-colors font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddYear}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-teal-600 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-shadow font-semibold"
                >
                  Add Year
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.3)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}>
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-900">Confirm Deletion</h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X size={24} className="text-slate-600" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-slate-600">
                  Are you sure you want to delete the academic year{' '}
                  <span className="font-semibold text-slate-900">
                    {yearConfigs.find(config => config.id === deleteYearId)?.year}
                  </span>?
                  This action cannot be undone.
                </p>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-900 rounded-lg hover:bg-slate-50 transition-colors font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteYear}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Configuration;