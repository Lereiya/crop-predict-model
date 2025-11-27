export const Footer = () => {
  return (
    <footer className="bg-muted/50 border-t border-border mt-20">
      <div className="container mx-auto px-4 py-6">
        <div className="text-center text-sm text-muted-foreground">
          <p className="mb-2">
            <strong>Academic Project Disclaimer:</strong> This is a capstone project for educational purposes.
          </p>
          <p>
            Predictions are generated using machine learning models trained on historical data and should not be
            used as the sole basis for agricultural decisions. For production use, consult with agricultural
            experts and conduct thorough field validation.
          </p>
          <p className="mt-4">
            © 2025 CropPredict ML System | Developed by Lereiya Cepha Inoti
          </p>
        </div>
      </div>
    </footer>
  );
};
