type Props = {
  text: string;
  onClick?: () => void;
};

export function Buttons({ text, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="text-white titulos border-3 cursor-pointer rounded-full border-black py-2 px-8 bg-[#FF4A7F]"
    >
      {text}
    </button>
  );
}