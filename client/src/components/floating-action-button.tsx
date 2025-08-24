interface FloatingActionButtonProps {
  onClick: () => void;
}

export default function FloatingActionButton({ onClick }: FloatingActionButtonProps) {
  return (
    <button 
      className="fixed bottom-24 right-6 w-14 h-14 bg-accent text-white rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-105 flex items-center justify-center z-30"
      onClick={onClick}
      data-testid="fab-qr-scanner"
    >
      <span className="material-icons">qr_code_scanner</span>
    </button>
  );
}
