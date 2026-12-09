package com.library.management.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class BookViewController {

    @GetMapping("/books")
    public String booksPage(Model model) {
        model.addAttribute("activePage", "books");
        return "books";
    }
}