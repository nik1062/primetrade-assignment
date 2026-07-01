const styles = {
  error: 'bg-red-50 text-red-700 border-red-200',
  success: 'bg-green-50 text-green-700 border-green-200',
};

const Alert = ({ type = 'error', message }) => {
  if (!message) return null;
  return (
    <div className={`mb-4 rounded-lg border px-4 py-2 text-sm ${styles[type]}`}>
      {message}
    </div>
  );
};

export default Alert;
