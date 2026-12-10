
package com.library.management.service.impl;

import com.library.management.service.ReturnService;
import com.library.management.service.BorrowingService;

import com.library.management.repository.BorrowingRepository;
import com.library.management.repository.BookRepository;

import com.library.management.entity.Borrowing;
import com.library.management.entity.Book;

import com.library.management.enums.BorrowingStatus;
import com.library.management.dto.response.BorrowingResponse;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@Transactional
public class ReturnServiceImpl implements ReturnService {

    private final BorrowingRepository borrowingRepository;
    private final BookRepository bookRepository;
    private final BorrowingService borrowingService;

    public ReturnServiceImpl(
            BorrowingRepository borrowingRepository,
            BookRepository bookRepository,
            BorrowingService borrowingService) {

        this.borrowingRepository = borrowingRepository;
        this.bookRepository = bookRepository;
        this.borrowingService = borrowingService;
    }


    @Override
    public BorrowingResponse returnBook(Long borrowingId) {

        // 1. Find borrowing record
        Borrowing borrowing = borrowingRepository.findById(borrowingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Borrowing record not found."
                        )
                );

        // 2. Prevent duplicate return
        if (borrowing.getStatus() == BorrowingStatus.RETURNED) {
            throw new IllegalStateException(
                    "This book has already been returned."
            );
        }

        // 3. Get associated book
        Book book = borrowing.getBook();

        // 4. Prevent incorrect stock increase
        if (book.getAvailableCopies() >= book.getTotalCopies()) {
            throw new IllegalStateException(
                    "Book availability is already at its maximum."
            );
        }

        // 5. Update borrowing information
        borrowing.setReturnDate(LocalDate.now());
        borrowing.setStatus(BorrowingStatus.RETURNED);
        borrowing.setUpdatedAt(LocalDateTime.now());

        // 6. Increase available book copies
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        book.setUpdatedAt(LocalDateTime.now());

        // 7. Save changes
        borrowingRepository.save(borrowing);
        bookRepository.save(book);

        // 8. Return updated response
        return borrowingService.getBorrowingById(borrowing.getId());
    }


}
