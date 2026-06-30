type Props = {
  text: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
};

export function ButtonsPixel({ text, onClick, type = "button" }: Props) {
  return (
    <button 
      className="hover:cursor-pointer text-white titulos border-4 rounded-lg text-sm lg:text-lg border-black py-2 px-4 lg:py-2 lg:px-8 bg-[#FF4A7F] shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
      onClick={onClick}
      type={type}
    >
      {text}
    </button>
  );
}