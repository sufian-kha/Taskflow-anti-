package com.taskmanager.service;

import com.taskmanager.model.Task;
import com.taskmanager.model.User;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;

    public Task createTask(Task task, String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow(() -> new RuntimeException("User not found"));
        task.setUser(user);
        Task savedTask = taskRepository.save(task);
        activityLogService.logActivity(user, "Created task: " + task.getTitle());
        return savedTask;
    }

    public Task updateTask(Long id, Task taskDetails, String userEmail) {
        Task task = taskRepository.findById(id).orElseThrow(() -> new RuntimeException("Task not found"));
        User user = userRepository.findByEmail(userEmail).orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!task.getUser().getId().equals(user.getId()) && !user.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("Unauthorized");
        }

        task.setTitle(taskDetails.getTitle());
        task.setDescription(taskDetails.getDescription());
        task.setDeadline(taskDetails.getDeadline());
        task.setPriority(taskDetails.getPriority());
        task.setStatus(taskDetails.getStatus());

        Task updatedTask = taskRepository.save(task);
        activityLogService.logActivity(user, "Updated task: " + task.getTitle());
        return updatedTask;
    }

    public void deleteTask(Long id, String userEmail) {
        Task task = taskRepository.findById(id).orElseThrow(() -> new RuntimeException("Task not found"));
        User user = userRepository.findByEmail(userEmail).orElseThrow(() -> new RuntimeException("User not found"));

        if (!task.getUser().getId().equals(user.getId()) && !user.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("Unauthorized");
        }

        taskRepository.delete(task);
        activityLogService.logActivity(user, "Deleted task: " + task.getTitle());
    }

    public List<Task> getTasksByUser(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow(() -> new RuntimeException("User not found"));
        return taskRepository.findByUser(user);
    }
    
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }
}
