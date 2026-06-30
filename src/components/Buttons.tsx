type Props = {
  text: string;
  onClick?: () => void;
};

export function Buttons({ text, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="cursor-pointer mt-6 w-full py-4 rounded-2xl bg-[#FF4A7F] text-white titulos text-sm shadow-[0_6px_0_#cc2d5e] active:shadow-[0_2px_0_#cc2d5e] active:translate-y-1 transition-all disabled:opacity-60"
    >
      {text}
    </button>
  );
}