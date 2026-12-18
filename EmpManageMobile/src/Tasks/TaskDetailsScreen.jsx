import { ScreenScrollView } from '../Components/ScreenScroll';
import React, { useState } from "react";
import DateTimePicker from "../Components/CompatibleDateTimePicker";
import { Platform, Text, View } from "react-native";
import { useSelector } from "react-redux";
import WorkScreen, { Action, Field, LoadMessage, WorkCard, workStyles } from "../Components/WorkScreen";
import useWorkResource from "../Hooks/useWorkResource";
import { apiError, displayDate, personName, workApi } from "../Utils/workApi";

const priorities = ["Low", "Medium", "High", "Urgent"];
const workStatuses = ["Pending", "In Progress", "Revision Required", "Overdue"];

function DateField({ label, value, onChange, optional }) {
  const [mode, setMode] = useState(null);
  function change(event, selected) {
    if (Platform.OS === "android") setMode(null);
    if (event.type === "dismissed" || !selected) return;
    const next = value ? new Date(value) : new Date();
    if (!value) next.setHours(17, 0, 0, 0);
    if (mode === "date") next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    else next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    onChange(next);
  }
  return (
    <View className="gap-2">
      <Text className="font-semibold text-white">{label}{optional ? " (optional)" : ""}</Text>
      <Text className="text-sm text-slate-300">{displayDate(value)}</Text>
      <View className="flex-row flex-wrap gap-2">
        <Action label="Choose date" onPress={() => setMode("date")} />
        {value && <Action label="Choose time" onPress={() => setMode("time")} />}
        {optional && value && <Action label="Clear" onPress={() => { setMode(null); onChange(null); }} />}
      </View>
      {mode && <>
        <DateTimePicker value={value ?? new Date()} mode={mode} onChange={change} onFallbackClose={() => setMode(null)} themeVariant="dark" />
        {Platform.OS === "ios" && <Action label="Done" onPress={() => setMode(null)} />}
      </>}
    </View>
  );
}

function TaskForm({ task, assignees, selectedAssignee, busy, onSave }) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState(task?.priority ?? "Medium");
  const [assignedTo, setAssignedTo] = useState(selectedAssignee ?? "");
  const [startDate, setStartDate] = useState(task?.startDate ? new Date(task.startDate) : null);
  const [dueDate, setDueDate] = useState(task?.dueDate ? new Date(task.dueDate) : null);
  const [assigneeSearch, setAssigneeSearch] = useState("");
  const [error, setError] = useState("");
  const eligible = assignees.filter((person) => !selectedAssignee || person._id === selectedAssignee);
  const options = eligible.filter((person) => [personName(person), person.employeeId]
    .some((value) => value?.toLowerCase().includes(assigneeSearch.trim().toLowerCase())));

  function submit() {
    if (!title.trim() || !description.trim() || !dueDate || (!task && !eligible.some((person) => person._id === assignedTo))) {
      setError("Enter a title, description and due date, then choose an eligible assignee.");
      return;
    }
    if (dueDate < (startDate ?? new Date())) {
      setError("Due date must be on or after the start date.");
      return;
    }
    setError("");
    onSave(task ? "edit" : "create", {
      title: title.trim(), description: description.trim(), priority, dueDate: dueDate.toISOString(),
      ...(startDate && { startDate: startDate.toISOString() }),
      ...(!task && { assignedTo }),
    });
  }
  return (
    <WorkCard className="gap-4">
      <Field label="Title" value={title} onChangeText={setTitle} />
      <Field label="Description" multiline value={description} onChangeText={setDescription} />
      {!task && (
        <View className="gap-2">
          <Text className="font-semibold text-white">Assign to</Text>
          {!selectedAssignee && eligible.length > 0 && <Field label="Find a person" value={assigneeSearch} onChangeText={setAssigneeSearch} />}
          {!options.length && <Text className="text-slate-300">{eligible.length ? "No matching team members." : "No eligible assignees are available."}</Text>}
          <View className="flex-row flex-wrap gap-2">
            {options.map((person) => <Action key={person._id} label={personName(person)}
              primary={person._id === assignedTo} onPress={() => setAssignedTo(person._id)} />)}
          </View>
        </View>
      )}
      <View className="gap-2">
        <Text className="font-semibold text-white">Priority</Text>
        <View className="flex-row flex-wrap gap-2">
          {priorities.map((value) => <Action key={value} label={value} primary={value === priority} onPress={() => setPriority(value)} />)}
        </View>
      </View>
      <DateField label="Start date" value={startDate} onChange={setStartDate} optional={!task} />
      <DateField label="Due date" value={dueDate} onChange={setDueDate} />
      {error && <Text accessibilityRole="alert" className="text-rose-200">{error}</Text>}
      <Action label={busy ? "Saving?" : task ? "Save changes" : "Create task"} disabled={busy || (!task && !eligible.length)} primary onPress={submit} />
    </WorkCard>
  );
}

function TaskActionForm({ action, task, busy, onSave, onCancel }) {
  const [progress, setProgress] = useState(String(task.progress ?? 0));
  const [remarks, setRemarks] = useState(action === "review" ? "" : task.remarks ?? "");
  const [decision, setDecision] = useState("Completed");
  const [error, setError] = useState("");

  function submit() {
    if (action === "progress" && (!progress.trim() || !Number.isFinite(Number(progress)) || Number(progress) < 0 || Number(progress) > 100)) {
      setError("Enter progress between 0 and 100.");
      return;
    }
    if (action === "review" && decision === "Revision Required" && !remarks.trim()) {
      setError("Enter feedback for the revision.");
      return;
    }
    setError("");
    if (action === "review") onSave(action, { status: decision, reviewRemark: remarks });
    else if (action === "progress") onSave(action, { progress: Number(progress), remarks });
    else if (action === "submit") onSave(action, { markComplete: true, remarks });
    else onSave(action);
  }

  const labels = { progress: "Save progress", submit: "Submit for review", review: "Save review", delete: "Delete task" };
  return (
    <WorkCard className="gap-4">
      {action === "delete" ? <Text className="text-white">Delete ?{task.title}??</Text> : <>
        {action === "progress" && <>
          <Field label="Progress (%)" keyboardType="decimal-pad" value={progress} onChangeText={setProgress} />
          <Text className="text-sm text-slate-300">Set progress to 0% for Pending. Higher values set the task to In Progress.</Text>
        </>}
        {action === "submit" && <Text className="text-slate-200">This sets progress to 100% and sends the task for review.</Text>}
        {action === "review" && <View className="flex-row flex-wrap gap-2">
          <Action label="Approve and complete" primary={decision === "Completed"} onPress={() => setDecision("Completed")} />
          <Action label="Request revision" primary={decision === "Revision Required"} onPress={() => setDecision("Revision Required")} />
        </View>}
        <Field label={action === "review" ? "Review feedback" : "Work notes"} multiline value={remarks} onChangeText={setRemarks} />
      </>}
      {error && <Text accessibilityRole="alert" className="text-rose-200">{error}</Text>}
      <View className="flex-row flex-wrap gap-2">
        <Action label="Cancel" disabled={busy} onPress={onCancel} />
        <Action label={busy ? "Saving?" : labels[action]} disabled={busy} primary onPress={submit} />
      </View>
    </WorkCard>
  );
}

export default function TaskDetailsScreen({ route, navigation }) {
  const user = useSelector((state) => state.user.user);
  const { taskId, assignedTo } = route.params ?? {};
  const [action, setAction] = useState(taskId ? "view" : "create");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const resource = useWorkResource(taskId ? `/api/tasks/get-task/${taskId}` : "/api/tasks/assignees");
  const task = resource.data?.task;
  const mine = Boolean(task?.assignedTo && task.assignedTo._id === user._id);
  const canWork = mine && ["MANAGER", "EMPLOYEE"].includes(user.role)
    && workStatuses.includes(task.status) && (!task.startDate || new Date(task.startDate) <= new Date());
  const canManage = user.role === "ADMIN" || (user.role === "MANAGER" && task?.assignedBy?._id === user._id);
  const editable = task && !["Completed", "Under Review"].includes(task.status);
  const canReview = ["ADMIN", "MANAGER"].includes(user.role) && !mine && task?.status === "Under Review";
  const names = { view: "Task details", create: "Create task", edit: "Edit task", progress: "Update progress", submit: "Mark work complete", review: "Review task", delete: "Delete task" };

  function show(next) {
    setAction(next);
    setError("");
    setNotice("");
  }

  async function save(next, data) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const patchRoutes = { edit: "update-task", progress: "update-task-progress", submit: "submit-task", review: "review-task" };
      const response = next === "create" ? await workApi.post("/api/tasks/create-task", data)
        : next === "delete" ? await workApi.delete(`/api/tasks/delete-task/${taskId}`)
        : await workApi.patch(`/api/tasks/${patchRoutes[next]}/${taskId}`, data);
      if (next === "create" || next === "delete") navigation.goBack();
      else {
        setAction("view");
        setNotice(response.data.message);
        resource.reload();
      }
    } catch (failure) {
      setError(apiError(failure, "Could not save the task."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <WorkScreen detail title={names[action]}>
      <ScreenScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={workStyles.detailContent}>
        <LoadMessage loading={resource.loading} error={resource.error} retry={resource.reload} />
        {error && <Text accessibilityRole="alert" className="text-rose-200">{error}</Text>}
        {notice && <Text accessibilityRole="alert" className="text-emerald-200">{notice}</Text>}
        {resource.data && (action === "create" || action === "edit") && (
          <TaskForm key={action} task={task} assignees={resource.data.assignees ?? []} selectedAssignee={assignedTo} busy={busy} onSave={save} />
        )}
        {task && action === "view" && (
          <WorkCard className="gap-3">
            <Text className="text-xl font-bold text-white">{task.title}</Text>
            <Text className="text-slate-200">{task.description}</Text>
            <Text className="font-semibold text-cyan-100">{task.status} ? {task.progress ?? 0}% ? {task.priority}</Text>
            <Text className="text-slate-200">Assigned to {personName(task.assignedTo)} by {personName(task.assignedBy)}</Text>
            <Text className="text-slate-200">Starts {displayDate(task.startDate)}{"\n"}Due {displayDate(task.dueDate)}</Text>
            {task.remarks ? <Text className="text-slate-200">Work notes: {task.remarks}</Text> : null}
            {task.reviewRemark ? <Text className="text-slate-200">Review feedback: {task.reviewRemark}</Text> : null}
            <View className="flex-row flex-wrap gap-2">
              {canManage && editable && <Action label="Edit task" onPress={() => show("edit")} />}
              {canManage && editable && <Action label="Delete task" onPress={() => show("delete")} />}
              {canReview && <Action label="Review task" primary onPress={() => show("review")} />}
              {canWork && <Action label="Update progress" onPress={() => show("progress")} />}
              {canWork && <Action label="Mark work complete" primary onPress={() => show("submit")} />}
            </View>
          </WorkCard>
        )}
        {task && ["progress", "submit", "review", "delete"].includes(action) && (
          <TaskActionForm key={action} action={action} task={task} busy={busy} onSave={save} onCancel={() => show("view")} />
        )}
        {action === "edit" && <Action label="Cancel edit" disabled={busy} onPress={() => show("view")} />}
      </ScreenScrollView>
    </WorkScreen>
  );
}
