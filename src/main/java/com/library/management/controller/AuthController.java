
package com.library.management.controller;

import com.library.management.dto.request.RegisterRequest;
import com.library.management.dto.response.MemberResponse;
import com.library.management.service.MemberService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final MemberService memberService;

    public AuthController(MemberService memberService) {
        this.memberService = memberService;
    }

    // Public member registration
    @PostMapping("/register")
    public ResponseEntity<MemberResponse> register(
            @RequestBody RegisterRequest request) {

        MemberResponse response =
            memberService.registerMember(request);

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }
}
