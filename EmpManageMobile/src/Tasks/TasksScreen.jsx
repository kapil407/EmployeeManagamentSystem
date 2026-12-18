import { ScreenFlatList } from '../Components/ScreenScroll';
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import WorkScreen, { Action, Field, LoadMessage, WorkCard, workStyles } from "../Components/WorkScreen";
import useWorkResource from "../Hooks/useWorkResource";
import { displayDate, personName } from "../Utils/workApi";

export function TaskList({ assignedTo, initialView }) {
  const navigation = useNavigation();
  const role = useSelector((state) => state.user.user.role);
  const managerView = initialView === "My Tasks" ? "My Tasks" : "Team Tasks";
  const [tab, setTab] = useState(role === "MANAGER" ? managerView : "All");
  const [search, setSearch] = useState("");
  const endpoint = role === "ADMIN" ? "/get-all-tasks"
    : role === "MANAGER" && tab === "Team Tasks" ? "/get-team-tasks" : "/get-my-tasks";
  const resource = useWorkResource(`/api/tasks${endpoint}${assignedTo ? `?assignedTo=${encodeURIComponent(assignedTo)}` : ""}`);
  const tasks = resource.data?.tasks ?? [];
  const query = search.trim().toLowerCase();
  const tabs = assignedTo ? [] : role === "ADMIN" ? ["All", "Managers", "Employees"]
    : role === "MANAGER" ? ["Team Tasks", "My Tasks"] : [];
  const filtered = tasks.filter((task) => {
    if (tab === "Managers" && task.assignedTo?.role !== "MANAGER") return false;
    if (tab === "Employees" && task.assignedTo?.role !== "EMPLOYEE") return false;
    return [task.title, personName(task.assignedTo), personName(task.assignedBy)]
      .some((value) => value?.toLowerCase().includes(query));
  });

  return (
    <View className="flex-1 px-4 pt-3">
      <View className="mb-3 flex-row flex-wrap items-center justify-between gap-2">
        <Text className="text-2xl font-bold text-white">{role === "EMPLOYEE" ? "My Tasks" : "Tasks"}</Text>
        {role !== "EMPLOYEE" && <Action label="Create task" primary onPress={() => navigation.navigate("task-details", { assignedTo })} />}
      </View>
      {tabs.length > 0 && <View className="mb-3 flex-row flex-wrap gap-2">
        {tabs.map((name) => <Action key={name} label={name} primary={tab === name} onPress={() => setTab(name)} />)}
      </View>}
      <Field label="Search tasks" placeholder="Title or person" value={search} onChangeText={setSearch} />
      <Text className="my-2 text-sm text-slate-300">{filtered.length} {filtered.length === 1 ? "task" : "tasks"}</Text>
      <ScreenFlatList data={filtered} keyExtractor={(task) => task._id} onRefresh={resource.reload} refreshing={resource.loading}
        contentContainerStyle={workStyles.listContent}
        ListHeaderComponent={resource.error && filtered.length ? <LoadMessage error={resource.error} retry={resource.reload} /> : null}
        ListEmptyComponent={<LoadMessage loading={resource.loading} error={resource.error} retry={resource.reload}
          empty={query ? "No tasks match your search." : "No tasks yet."} />}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button"
            onPress={() => navigation.navigate("task-details", { taskId: item._id })}>
            <WorkCard>
              <View className="flex-row flex-wrap items-start justify-between gap-2">
                <Text className="flex-1 text-base font-bold text-white">{item.title}</Text>
                <Text className="rounded-lg bg-cyan-300/15 px-2 py-1 text-xs text-cyan-100">{item.status}</Text>
              </View>
              <Text className="mt-2 text-sm text-slate-200" numberOfLines={2}>{item.description}</Text>
              <Text className="mt-2 text-xs text-slate-300">
                {role === "EMPLOYEE" || tab === "My Tasks" ? `From ${personName(item.assignedBy)}` : `For ${personName(item.assignedTo)}`}
                {" · "}{item.priority}{" · "}{item.progress ?? 0}% complete
              </Text>
              <Text className={`mt-1 text-xs ${item.isOverdue ? "text-rose-200" : "text-slate-300"}`}>
                Due {displayDate(item.dueDate)}{item.isOverdue ? " · Overdue" : ""}
              </Text>
            </WorkCard>
          </Pressable>
        )}
      />
    </View>
  );
}

export default function TasksScreen({ route }) {
  const { assignedTo, taskView } = route?.params ?? {};
  return <WorkScreen><TaskList key={taskView} assignedTo={assignedTo} initialView={taskView} /></WorkScreen>;
}
