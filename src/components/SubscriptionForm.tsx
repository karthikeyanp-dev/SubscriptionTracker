import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { Subscription, SubscriptionFormData } from '../types/subscription';
import { calculateEndDate } from '../utils/dateUtils';

interface SubscriptionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (subscription: SubscriptionFormData) => void;
  editingSubscription?: Subscription | null;
}

const initialFormData: SubscriptionFormData = {
  serviceName: '',
  startDate: '',
  endDate: '',
  subscriptionType: 'Monthly',
  mobileNumber: '',
  email: '',
  paymentMethod: '',
  cardBank: '',
  autoRenewal: false
};

export const SubscriptionForm: React.FC<SubscriptionFormProps> = ({
  isOpen,
  onClose,
  onSave,
  editingSubscription
}) => {
  const [formData, setFormData] = useState<SubscriptionFormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<SubscriptionFormData>>({});
  const [autoCalculateEndDate, setAutoCalculateEndDate] = useState(true);

  useEffect(() => {
    if (editingSubscription) {
      const { id, createdAt, ...editData } = editingSubscription;
      setFormData(editData);
      setAutoCalculateEndDate(false);
    } else {
      setFormData(initialFormData);
      setAutoCalculateEndDate(true);
    }
    setErrors({});
  }, [editingSubscription, isOpen]);

  useEffect(() => {
    if (autoCalculateEndDate && formData.startDate && formData.subscriptionType !== 'Custom') {
      const calculatedEndDate = calculateEndDate(formData.startDate, formData.subscriptionType);
      setFormData(prev => ({ ...prev, endDate: calculatedEndDate }));
    }
  }, [formData.startDate, formData.subscriptionType, autoCalculateEndDate]);

  const validateForm = (): boolean => {
    const newErrors: Partial<SubscriptionFormData> = {};

    if (!formData.serviceName.trim()) {
      newErrors.serviceName = 'Service name is required';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (formData.startDate && formData.endDate && new Date(formData.startDate) >= new Date(formData.endDate)) {
      newErrors.endDate = 'End date must be after start date';
    }

    if (!formData.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (!/^\+?[\d\s\-\(\)]{10,}$/.test(formData.mobileNumber.trim())) {
      newErrors.mobileNumber = 'Please enter a valid mobile number';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.paymentMethod.trim()) {
      newErrors.paymentMethod = 'Payment method is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
      setFormData(initialFormData);
      onClose();
    }
  };

  const handleInputChange = (field: keyof SubscriptionFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            {editingSubscription ? 'Edit Subscription' : 'Add New Subscription'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              App/Service Name *
            </label>
            <input
              type="text"
              value={formData.serviceName}
              onChange={(e) => handleInputChange('serviceName', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 ${
                errors.serviceName ? 'border-red-300' : 'border-gray-300 dark:border-gray-700'
              }`}
              placeholder="Netflix, Spotify, etc."
            />
            {errors.serviceName && (
              <p className="text-red-500 text-sm mt-1">{errors.serviceName}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleInputChange('startDate', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 ${
                  errors.startDate ? 'border-red-300' : 'border-gray-300 dark:border-gray-700'
                }`}
              />
              {errors.startDate && (
                <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Subscription Type
              </label>
              <select
                value={formData.subscriptionType}
                onChange={(e) => {
                  handleInputChange('subscriptionType', e.target.value as any);
                  if (e.target.value !== 'Custom') {
                    setAutoCalculateEndDate(true);
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200"
              >
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              End Date *
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => {
                handleInputChange('endDate', e.target.value);
                setAutoCalculateEndDate(false);
              }}
              className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 ${
                errors.endDate ? 'border-red-300' : 'border-gray-300 dark:border-gray-700'
              }`}
            />
            {errors.endDate && (
              <p className="text-red-500 text-sm mt-1">{errors.endDate}</p>
            )}
            {autoCalculateEndDate && formData.subscriptionType !== 'Custom' && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Auto-calculated based on subscription type</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Mobile Number *
            </label>
            <input
              type="tel"
              value={formData.mobileNumber}
              onChange={(e) => handleInputChange('mobileNumber', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 ${
                errors.mobileNumber ? 'border-red-300' : 'border-gray-300 dark:border-gray-700'
              }`}
              placeholder="+1 234 567 8900"
            />
            {errors.mobileNumber && (
              <p className="text-red-500 text-sm mt-1">{errors.mobileNumber}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Email ID *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 ${
                errors.email ? 'border-red-300' : 'border-gray-300 dark:border-gray-700'
              }`}
              placeholder="example@email.com"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Payment Method *
            </label>
            <select
              value={formData.paymentMethod}
              onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 ${
                errors.paymentMethod ? 'border-red-300' : 'border-gray-300 dark:border-gray-700'
              }`}
            >
              <option value="">Select payment method</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Debit Card">Debit Card</option>
              <option value="PayPal">PayPal</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Digital Wallet">Digital Wallet</option>
              <option value="Other">Other</option>
            </select>
            {errors.paymentMethod && (
              <p className="text-red-500 text-sm mt-1">{errors.paymentMethod}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Card/Bank *
            </label>
            <input
              type="text"
              value={formData.cardBank}
              onChange={(e) => handleInputChange('cardBank', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 ${
                errors.cardBank ? 'border-red-300' : 'border-gray-300 dark:border-gray-700'
              }`}
              placeholder="Chase Visa, Wells Fargo, etc."
            />
            {errors.cardBank && (
              <p className="text-red-500 text-sm mt-1">{errors.cardBank}</p>
            )}
          </div>

          <div className="flex items-center">
            <input
              id="auto-renewal"
              type="checkbox"
              checked={formData.autoRenewal}
              onChange={(e) => handleInputChange('autoRenewal', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="auto-renewal" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
              Auto Renewal Enabled
            </label>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-100 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg font-medium transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center justify-center transition-colors duration-200"
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};