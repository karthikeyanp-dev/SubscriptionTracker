import React from 'react';
import { Calendar, Mail, Phone, CreditCard, Edit, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import { Subscription } from '../types/subscription';
import { formatDate, getDaysUntilExpiration, isExpiringSoon, isExpired } from '../utils/dateUtils';

interface SubscriptionCardProps {
  subscription: Subscription;
  onEdit: (subscription: Subscription) => void;
  onDelete: (id: string) => void;
}

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  subscription,
  onEdit,
  onDelete
}) => {
  const daysUntilExpiration = getDaysUntilExpiration(subscription.endDate);
  const expiringSoon = isExpiringSoon(subscription.endDate);
  const expired = isExpired(subscription.endDate);

  const getStatusColor = () => {
    if (expired) return 'bg-red-100 text-red-800 border-red-200';
    if (expiringSoon) return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-green-100 text-green-800 border-green-200';
  };

  const getStatusText = () => {
    if (expired) return `Expired ${Math.abs(daysUntilExpiration)} days ago`;
    if (expiringSoon) return `Expires in ${daysUntilExpiration} days`;
    return `${daysUntilExpiration} days remaining`;
  };

  const getStatusIcon = () => {
    if (expired) return <AlertCircle className="h-4 w-4" />;
    if (expiringSoon) return <AlertCircle className="h-4 w-4" />;
    return <CheckCircle className="h-4 w-4" />;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-all duration-200 hover:shadow-md">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
            {subscription.serviceName}
          </h3>
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor()}`}>
            {getStatusIcon()}
            <span className="ml-1">{getStatusText()}</span>
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(subscription)}
            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors duration-200"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(subscription.id)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-200"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
            <div>
              <div className="font-medium">Start</div>
              <div>{formatDate(subscription.startDate)}</div>
            </div>
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
            <div>
              <div className="font-medium">End</div>
              <div>{formatDate(subscription.endDate)}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
          <span className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-md">
            {subscription.subscriptionType}
          </span>
          <span className="ml-3">
            Auto-renewal: {subscription.autoRenewal ? 'Yes' : 'No'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <Phone className="h-4 w-4 mr-2 text-gray-400" />
            <span>{subscription.mobileNumber}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <Mail className="h-4 w-4 mr-2 text-gray-400" />
            <span className="truncate">{subscription.email}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <CreditCard className="h-4 w-4 mr-2 text-gray-400" />
            <span>{subscription.paymentMethod}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <CreditCard className="h-4 w-4 mr-2 text-gray-400" />
            <span>{subscription.cardBank}</span>
          </div>
        </div>
      </div>
    </div>
  );
};