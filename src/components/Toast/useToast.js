import { useContext } from 'react';
import { ToastContext } from './toastContext.js';

/** const toast = useToast(); toast.show({ title, description?, tone?: 'success' | 'warning' | 'info' | 'tip' }) */
export const useToast = () => useContext(ToastContext);
