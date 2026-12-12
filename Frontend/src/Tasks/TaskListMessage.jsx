export default function TaskListMessage({ loading, error, empty, reload }) {
  if (loading) return <p role="status" className="p-4 text-center text-gray-300">Loading tasks…</p>;

  if (error) {
    return (
      <div role="alert" className="p-4 text-center text-red-300">
        {error} <button type="button" onClick={reload} className="ml-2 font-semibold text-cyan-400 underline">Retry</button>
      </div>
    );
  }

  return empty ? <p className="p-4 text-center text-gray-400">No tasks found.</p> : null;
}
