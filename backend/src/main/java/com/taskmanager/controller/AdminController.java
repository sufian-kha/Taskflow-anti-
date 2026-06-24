package com.taskmanager.controller;

import com.taskmanager.model.ActivityLog;
import com.taskmanager.model.User;
import com.taskmanager.service.ActivityLogService;
import com.taskmanager.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserService userService;
    private final ActivityLogService activityLogService;

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.findAllUsers());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok("User deleted successfully");
    }

    @GetMapping("/activity")
    public ResponseEntity<List<ActivityLog>> getAllActivity() {
        return ResponseEntity.ok(activityLogService.getAllActivity());
    }
}
