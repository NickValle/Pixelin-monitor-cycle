type Props = {
  text: string;
};

export function Buttons({ text }: Props) {
  return (
    <button className="text-white titulos border-3 rounded-full border-[#383838] py-2 px-8 bg-[#FF4A7F]">
      {text}
    </button>
  );
}