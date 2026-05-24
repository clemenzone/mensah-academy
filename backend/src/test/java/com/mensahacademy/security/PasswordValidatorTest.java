package com.mensahacademy.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PasswordValidatorTest {

    @Test
    void validPassword_withAllRequirements_returnsTrue() {
        assertTrue(PasswordValidator.isValid("Password1"));
        assertTrue(PasswordValidator.isValid("Abcdefg1"));
        assertTrue(PasswordValidator.isValid("MyP4ssword"));
        assertTrue(PasswordValidator.isValid("LongerPassword123"));
    }

    @Test
    void invalidPassword_null_returnsFalse() {
        assertFalse(PasswordValidator.isValid(null));
    }

    @Test
    void invalidPassword_tooShort_returnsFalse() {
        assertFalse(PasswordValidator.isValid("Pass1"));
        assertFalse(PasswordValidator.isValid("Ab1cdef"));
    }

    @Test
    void invalidPassword_noUppercase_returnsFalse() {
        assertFalse(PasswordValidator.isValid("password1"));
        assertFalse(PasswordValidator.isValid("abcdefg1"));
    }

    @Test
    void invalidPassword_noLowercase_returnsFalse() {
        assertFalse(PasswordValidator.isValid("PASSWORD1"));
        assertFalse(PasswordValidator.isValid("ABCDEFG1"));
    }

    @Test
    void invalidPassword_noDigit_returnsFalse() {
        assertFalse(PasswordValidator.isValid("Password"));
        assertFalse(PasswordValidator.isValid("Abcdefgh"));
    }

    @Test
    void invalidPassword_empty_returnsFalse() {
        assertFalse(PasswordValidator.isValid(""));
    }

    @Test
    void validPassword_exactlyEightChars_returnsTrue() {
        assertTrue(PasswordValidator.isValid("Abcdef1g"));
    }

    @Test
    void validPassword_withSpecialChars_returnsTrue() {
        assertTrue(PasswordValidator.isValid("P@ssw0rd!"));
    }
}
