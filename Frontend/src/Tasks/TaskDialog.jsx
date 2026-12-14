import { useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import {
  formatTaskDate,
  personName,
  priorities,
  taskApi,
  taskError,
} from "./taskApi";

const field =
  "mt-1 block w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none";
const secondary =
  "rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800";
const primary =
  "rounded-lg bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-200 disabled:opacity-50";

const headings = {
  view: "Task details",
  create: "Create task",
  edit: "Edit task",
  progress: "Update progress",
  submit: "Mark work complete",
  review: "Review task",
  delete: "Delete task",
};

function dateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function TaskFields({ task, assignees, employeeId }) {
  const [startDate, setStartDate] = useState(dateInput(task?.startDate));
  return (
    <>
      <label className="block">
        Title
        <input
          className={field}
          name="title"
          defaultValue={task?.title}
          required
        />
      </label>
      <label className="block">
        Description
        <textarea
          className={field}
          name="description"
          defaultValue={task?.description}
          rows="4"
          required
        />
      </label>
      {!task && (
        <label className="block">
          Assign to
          <select
            className={field}
            name="assignedTo"
            defaultValue={employeeId || ""}
            required
          >
            <option value="" disabled>
              Choose an assignee
            </option>
            {assignees
              .filter((person) => !employeeId || person._id === employeeId)
              .map((person) => (
                <option key={person._id} value={person._id}>
                  {personName(person)} ·{" "}
                  {person.employeeId || person.role.toLowerCase()}
                </option>
              ))}
          </select>
        </label>
      )}
      <label className="block">
        Priority
        <select
          className={field}
          name="priority"
          defaultValue={task?.priority || "Medium"}
        >
          {priorities.map((priority) => (
            <option key={priority}>{priority}</option>
          ))}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          {task ? "Start date" : "Start date (optional)"}
          <input
            className={field}
            type="datetime-local"
            name="startDate"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            required={Boolean(task)}
          />
        </label>
        <label className="block">
          Due date
          <input
            className={field}
            type="datetime-local"
            name="dueDate"
            min={startDate || undefined}
            defaultValue={dateInput(task?.dueDate)}
            required
          />
        </label>
      </div>
    </>
  );
}

export default function TaskDialog({
  taskId,
  employeeId,
  user,
  onClose,
  onSaved,
}) {
  const dialog = useRef(null);
  const [action, setAction] = useState(taskId ? "view" : "create");
  const [loaded, setLoaded] = useState(null);
  const [request, setRequest] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [decision, setDecision] = useState("Completed");

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const endpoint = taskId ? `/get-task/${taskId}` : "/assignees";
    taskApi
      .get(endpoint, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setLoaded({ ...data, request });
      })
      .catch((failure) => {
        if (!controller.signal.aborted)
          setLoaded({
            error: taskError(failure, "Could not load task details."),
            request,
          });
      });
    return () => controller.abort();
  }, [taskId, request]);

  const current = loaded?.request === request ? loaded : null;
  const task = current?.task;
  const assignees = current?.assignees ?? [];
  const canAssign = assignees.some(
    (person) => !employeeId || person._id === employeeId,
  );
  const mine =
    task?.assignedTo && String(task.assignedTo._id) === String(user._id);
  const canManage =
    user.role === "ADMIN" ||
    (user.role === "MANAGER" &&
      task?.assignedBy &&
      String(task.assignedBy._id) === String(user._id));
  const editable = task && !["Completed", "Under Review"].includes(task.status);
  const canWork =
    mine &&
    ["MANAGER", "EMPLOYEE"].includes(user.role) &&
    ["Pending", "In Progress", "Revision Required", "Overdue"].includes(
      task.status,
    ) &&
    (!task.startDate || new Date(task.startDate) <= new Date());
  const canReview =
    ["ADMIN", "MANAGER"].includes(user.role) &&
    !mine &&
    task?.status === "Under Review";
  const employee = user.role === "EMPLOYEE";

  function show(nextAction) {
    setAction(nextAction);
    setError("");
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setBusy(true);
    try {
      let response;
      switch (action) {
        case "create":
        case "edit":
          if (!data.startDate) delete data.startDate;
          for (const date of ["startDate", "dueDate"]) {
            if (!data[date]) continue;
            data[date] =
              task?.[date] && data[date] === dateInput(task[date])
                ? task[date]
                : new Date(data[date]).toISOString();
          }
          response =
            action === "create"
              ? await taskApi.post("/create-task", data)
              : await taskApi.patch(`/update-task/${taskId}`, data);
          break;
        case "progress":
          response = await taskApi.patch(`/update-task-progress/${taskId}`, {
            ...data,
            progress: Number(data.progress),
          });
          break;
        case "submit":
          response = await taskApi.patch(`/submit-task/${taskId}`, {
            ...data,
            markComplete: true,
          });
          break;
        case "review":
          response = await taskApi.patch(`/review-task/${taskId}`, data);
          break;
        case "delete":
          response = await taskApi.delete(`/delete-task/${taskId}`);
          break;
        default:
          return;
      }
      onSaved(response.data.message);
    } catch (failure) {
      setError(taskError(failure, "Could not save the task."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="task-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto border p-0 text-slate-100 scheme-dark ${employee ? "max-w-md rounded-xl border-slate-600 bg-white/5 backdrop-blur-sm backdrop:bg-black/70" : "max-w-xl rounded-2xl border-slate-700 bg-white/5 backdrop-blur-sm shadow-2xl backdrop:bg-slate-950/75"}`}
    >
      <header className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-4">
        <h2 id="task-dialog-title" className="text-xl font-bold">
          {headings[action]}
        </h2>
        <button
          type="button"
          aria-label="Close task dialog"
          disabled={busy}
          onClick={onClose}
          className="rounded-lg p-2 hover:bg-slate-800"
        >
          <FiX size={20} />
        </button>
      </header>
      <div className="p-5 text-sm bg-black/5">
        {!current && (
          <p role="status" className="text-slate-300">
            Loading…
          </p>
        )}
        {current?.error && (
          <div role="alert" className="space-y-3 text-rose-200">
            <p>{current.error}</p>
            <button
              type="button"
              className={secondary}
              onClick={() => setRequest((value) => value + 1)}
            >
              Retry
            </button>
          </div>
        )}
        {action === "view" && task && (
          <>
            <h3 className="break-words text-lg font-semibold text-white">
              {task.title}
            </h3>
            <p className="mt-2 whitespace-pre-wrap break-words text-slate-300">
              {task.description}
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-3 rounded-lg bg-slate-950/30 p-4">
              {[
                ["Status", task.status],
                ["Progress", `${task.progress ?? 0}%`],
                ["Priority", task.priority],
                ["Department", task.department?.departmentName || "—"],
                ["Assigned to", personName(task.assignedTo)],
                ["Assigned by", personName(task.assignedBy)],
                ["Starts", formatTaskDate(task.startDate)],
                ["Due", formatTaskDate(task.dueDate)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-slate-400">{label}</dt>
                  <dd className="break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {task.remarks && (
              <div className="mt-4">
                <h4 className="font-semibold">Work notes</h4>
                <p className="whitespace-pre-wrap break-words text-slate-300">
                  {task.remarks}
                </p>
              </div>
            )}
            {task.reviewRemark && (
              <div className="mt-4">
                <h4 className="font-semibold">Review feedback</h4>
                <p className="whitespace-pre-wrap break-words text-slate-300">
                  {task.reviewRemark}
                </p>
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              {canManage && editable && (
                <button
                  type="button"
                  className={secondary}
                  onClick={() => show("edit")}
                >
                  Edit task
                </button>
              )}
              {canManage && editable && (
                <button
                  type="button"
                  className={secondary}
                  onClick={() => show("delete")}
                >
                  Delete task
                </button>
              )}
              {canReview && (
                <button
                  type="button"
                  className={primary}
                  onClick={() => show("review")}
                >
                  Review task
                </button>
              )}
              {canWork && (
                <button
                  type="button"
                  className={secondary}
                  onClick={() => show("progress")}
                >
                  Update progress
                </button>
              )}
              {canWork && (
                <button
                  type="button"
                  className={primary}
                  onClick={() => show("submit")}
                >
                  Mark work complete
                </button>
              )}
            </div>
          </>
        )}
        {action === "create" && current?.assignees && !canAssign && (
          <p className="text-slate-300">
            {employeeId
              ? "This employee is unavailable for task assignment."
              : user.role === "MANAGER"
                ? "There are no active employees assigned to your team. Ask an admin to assign a team member."
                : "No eligible assignees are available."}
          </p>
        )}
        {action !== "view" && (task || (action === "create" && canAssign)) && (
          <form onSubmit={save} className="space-y-4">
            <fieldset disabled={busy} className="min-w-0 space-y-4">
              {(action === "create" || action === "edit") && (
                <TaskFields
                  task={task}
                  assignees={assignees}
                  employeeId={employeeId}
                />
              )}
              {action === "progress" && (
                <label className="block">
                  Progress (%)
                  <input
                    className={field}
                    name="progress"
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    defaultValue={task.progress ?? 0}
                    required
                  />
                  <span className="text-slate-400">
                    0% sets the status to Pending. Any higher value sets it to
                    In Progress.
                  </span>
                </label>
              )}
              {action === "submit" && (
                <p>
                  Submitting sets progress to 100% and sends the task for
                  review.
                </p>
              )}
              {(action === "progress" || action === "submit") && (
                <label className="block">
                  Work notes
                  <textarea
                    className={field}
                    name="remarks"
                    defaultValue={task.remarks}
                    rows="4"
                  />
                </label>
              )}
              {action === "review" && (
                <>
                  <label className="block">
                    Decision
                    <select
                      className={field}
                      name="status"
                      value={decision}
                      onChange={(event) => setDecision(event.target.value)}
                    >
                      <option value="Completed">Approve and complete</option>
                      <option value="Revision Required">
                        Request revision
                      </option>
                    </select>
                  </label>
                  <label className="block">
                    Review feedback
                    <textarea
                      className={field}
                      name="reviewRemark"
                      rows="4"
                      required={decision === "Revision Required"}
                    />
                  </label>
                </>
              )}
              {action === "delete" && (
                <p>
                  Delete <strong>{task.title}</strong>?
                </p>
              )}
            </fieldset>
            {error && (
              <p
                role="alert"
                className="rounded-lg bg-rose-950/70 p-3 text-rose-200"
              >
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={secondary}
                disabled={busy}
                onClick={taskId ? () => show("view") : onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className={
                  action === "delete"
                    ? "rounded-lg bg-rose-600 px-4 py-2 font-bold text-white hover:bg-rose-500 disabled:opacity-50"
                    : primary
                }
              >
                {busy
                  ? "Saving…"
                  : {
                      create: "Create task",
                      edit: "Save changes",
                      progress: "Save progress",
                      submit: "Submit for review",
                      review: "Save review",
                      delete: "Delete task",
                    }[action]}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
