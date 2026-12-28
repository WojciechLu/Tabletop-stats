import { JSX } from "react";

interface CreateSessionLogModalProps {
onCloseModal: () => void;
children: React.ReactNode | React.ReactNode[] | JSX.Element;
title?: string;
isExpanded?: boolean;
}

const CreateSessionLogModal = ({
onCloseModal,
children,
title,
isExpanded = false,
}: CreateSessionLogModalProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500/70 p-4">
      <div
        className={`
          bg-white rounded-md w-full mx-auto
          max-h-[90vh] flex flex-col
          transition-all duration-300 ease-in-out
          ${isExpanded ? "max-w-5xl" : "max-w-md"}
        `}
      >
        <nav className="bg-black text-white flex justify-between items-center px-4 py-2 shrink-0 rounded-t-md">
          <span className="text-lg">{title}</span>

          <button
            type="button"
            className="bg-red-300/50 py-1 px-2 hover:bg-red-500/70 transition-all rounded-full text-sm"
            onClick={onCloseModal}
          >
            &#10005;
          </button>
        </nav>

        <div className="py-6 px-4 overflow-y-auto min-h-0">
          {children}
        </div>
      </div>
    </div>
  );
};

export default CreateSessionLogModal;