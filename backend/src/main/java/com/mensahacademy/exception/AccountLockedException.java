package com.mensahacademy.exception;

/**
 * Exception thrown when a user attempts to authenticate with a locked account.
 */
public class AccountLockedException extends RuntimeException {

    public AccountLockedException(String message) {
        super(message);
    }
}
