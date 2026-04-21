export const getToken = () => {
  return localStorage.getItem('token');
};

export const setToken = (token) => {
  localStorage.setItem('token', token);
};

export const removeToken = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const setUser = (user) => {
  localStorage.setItem('user', JSON.stringify(user));
};

export const getUserRole = () => {
  const user = getUser();
  return user ? user.role : null;
};

export const isAdmin = () => {
  return getUserRole() === 'ADMIN';
};

export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString();
};

export const formatCurrency = (amount) => {
  if (!amount) return '$0';
  return `$${parseFloat(amount).toFixed(2)}`;
};