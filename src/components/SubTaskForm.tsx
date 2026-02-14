import { useState, type FC } from 'react';

interface Props {
  onAdd: (text: string) => void;
}

const SubTaskForm: FC<Props> = ({ onAdd }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 mt-1">
      <input
        type="text"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Add subtask..."
        className="flex-1 min-w-0 border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
      />
      <button
        type="submit"
        disabled={!text.trim()}
        className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        + Add
      </button>
    </form>
  );
};

export default SubTaskForm;
