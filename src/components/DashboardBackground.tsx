export const DashboardBackground = () => {
  return (
    <div
      className="fixed inset-0 -z-10"
      style={{
        background: `
          radial-gradient(ellipse at 20% 30%, #7D2AE8 0%, transparent 60%),
          radial-gradient(ellipse at 80% 70%, #FFB88C 0%, transparent 60%),
          radial-gradient(ellipse at 50% 50%, #FFF8E7 0%, transparent 80%),
          radial-gradient(ellipse at 70% 20%, #7D2AE8 0%, transparent 40%),
          linear-gradient(135deg, #7D2AE8 0%, #FFB88C 50%, #FFF8E7 100%)
        `,
      }}
    />
  );
};
