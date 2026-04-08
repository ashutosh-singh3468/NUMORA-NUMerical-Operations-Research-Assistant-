#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <math.h>

int is_armstrong(int n) {
    if (n < 0) return 0;
    int original = n;
    int sum = 0;
    if (n == 0) return 1;
    while (n > 0) {
        int r = n % 10;
        sum += r * r * r;
        n /= 10;
    }
    return sum == original;
}

int is_perfect(int n) {
    if (n <= 1) return 0;
    int sum = 0;
    for (int i = 1; i < n; i++) {
        if (n % i == 0) sum += i;
    }
    return sum == n;
}

int factorial_digit(int n) {
    int fact = 1;
    for (int i = 1; i <= n; i++) fact *= i;
    return fact;
}

int is_strong(int n) {
    if (n < 0) return 0;
    int original = n;
    int sum = 0;
    if (n == 0) return 0;
    while (n > 0) {
        sum += factorial_digit(n % 10);
        n /= 10;
    }
    return sum == original;
}

int is_fibonacci(int n) {
    if (n < 0) return 0;
    int a = 0;
    int b = 1;
    while (b < n) {
        int c = a + b;
        a = b;
        b = c;
    }
    return n == 0 || b == n;
}

void digit_frequency(int n, int freq[10]) {
    for (int i = 0; i < 10; i++) freq[i] = 0;
    n = abs(n);
    if (n == 0) {
        freq[0] = 1;
        return;
    }
    while (n > 0) {
        freq[n % 10]++;
        n /= 10;
    }
}

void decimal_to_binary(int n, char *buffer, size_t size) {
    if (size == 0) return;
    if (n == 0) {
        snprintf(buffer, size, "0");
        return;
    }

    unsigned int value = (unsigned int) abs(n);
    char temp[128] = {0};
    int idx = 0;

    while (value > 0 && idx < 120) {
        temp[idx++] = (value % 2) + '0';
        value /= 2;
    }

    int out = 0;
    if (n < 0 && out < (int)size - 1) buffer[out++] = '-';
    for (int i = idx - 1; i >= 0 && out < (int)size - 1; i--) buffer[out++] = temp[i];
    buffer[out] = '\0';
}

int binary_to_decimal(const char *bin, int *ok) {
    *ok = 1;
    int dec = 0;
    for (int i = 0; bin[i] != '\0'; i++) {
        if (bin[i] != '0' && bin[i] != '1') {
            *ok = 0;
            return 0;
        }
        dec = dec * 2 + (bin[i] - '0');
    }
    return dec;
}

void normalize_letters(const char *src, int *counts) {
    for (int i = 0; i < 256; i++) counts[i] = 0;
    for (int i = 0; src[i] != '\0'; i++) {
        unsigned char ch = (unsigned char)tolower((unsigned char)src[i]);
        if (isalpha(ch)) counts[ch]++;
    }
}

int is_palindrome_string(const char *s) {
    int i = 0;
    int j = (int)strlen(s) - 1;

    while (i < j) {
        while (i < j && !isalnum((unsigned char)s[i])) i++;
        while (i < j && !isalnum((unsigned char)s[j])) j--;
        if (tolower((unsigned char)s[i]) != tolower((unsigned char)s[j])) return 0;
        i++;
        j--;
    }
    return 1;
}

void analyze_longest_word(const char *s, char *word, size_t size, int *maxLen) {
    int start = -1;
    int length = 0;
    *maxLen = 0;
    word[0] = '\0';

    for (int i = 0;; i++) {
        if (s[i] != '\0' && !isspace((unsigned char)s[i])) {
            if (start == -1) start = i;
            length++;
        } else {
            if (length > *maxLen && start >= 0) {
                *maxLen = length;
                int copyLen = length < (int)size - 1 ? length : (int)size - 1;
                strncpy(word, s + start, copyLen);
                word[copyLen] = '\0';
            }
            start = -1;
            length = 0;
        }

        if (s[i] == '\0') break;
    }
}

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("ERROR|Invalid arguments\n");
        return 1;
    }

    char *mode = argv[1];

    if (strcmp(mode, "calc") == 0) {
        if (argc < 5) {
            printf("ERROR|calc needs op num1 num2\n");
            return 1;
        }

        char *op = argv[2];
        double a = atof(argv[3]);
        double b = atof(argv[4]);
        double result = 0.0;

        if (strcmp(op, "add") == 0) result = a + b;
        else if (strcmp(op, "sub") == 0) result = a - b;
        else if (strcmp(op, "mul") == 0) result = a * b;
        else if (strcmp(op, "div") == 0) {
            if (b == 0) {
                printf("ERROR|Division by zero\n");
                return 1;
            }
            result = a / b;
        } else {
            printf("ERROR|Unknown operation\n");
            return 1;
        }

        printf("RESULT|%.6f\n", result);
        return 0;
    }

    if (strcmp(mode, "numcheck") == 0) {
        if (argc < 4) {
            printf("ERROR|numcheck needs operation input\n");
            return 1;
        }

        char *operation = argv[2];
        char *input = argv[3];
        int n = atoi(input);

        if (strcmp(operation, "armstrong") == 0) {
            printf("ANALYZE|Armstrong Number Check: %s\n", is_armstrong(n) ? "Yes" : "No");
        } else if (strcmp(operation, "perfect") == 0) {
            printf("ANALYZE|Perfect Number Check: %s\n", is_perfect(n) ? "Yes" : "No");
        } else if (strcmp(operation, "strong") == 0) {
            printf("ANALYZE|Strong Number Check: %s\n", is_strong(n) ? "Yes" : "No");
        } else if (strcmp(operation, "fibonacci") == 0) {
            printf("ANALYZE|Fibonacci Sequence Analysis: %s\n", is_fibonacci(n) ? "Belongs to Fibonacci sequence" : "Does not belong to Fibonacci sequence");
        } else if (strcmp(operation, "digitfreq") == 0) {
            int freq[10];
            char message[512] = "Number Frequency (digit count):";
            digit_frequency(n, freq);
            for (int i = 0; i < 10; i++) {
                if (freq[i] > 0) {
                    char part[32];
                    snprintf(part, sizeof(part), "\\nDigit %d => %d", i, freq[i]);
                    strncat(message, part, sizeof(message) - strlen(message) - 1);
                }
            }
            printf("ANALYZE|%s\n", message);
        } else if (strcmp(operation, "dec2bin") == 0) {
            char binary[128];
            decimal_to_binary(n, binary, sizeof(binary));
            printf("ANALYZE|Binary/Decimal Conversion Analysis:\nDecimal %d => Binary %s\n", n, binary);
        } else if (strcmp(operation, "bin2dec") == 0) {
            int ok = 0;
            int dec = binary_to_decimal(input, &ok);
            if (!ok) {
                printf("ERROR|Binary input must use only 0 and 1\n");
                return 1;
            }
            printf("ANALYZE|Binary/Decimal Conversion Analysis:\nBinary %s => Decimal %d\n", input, dec);
        } else {
            printf("ERROR|Unknown number analyzer option\n");
            return 1;
        }
        return 0;
    }

    if (strcmp(mode, "strcheck") == 0) {
        if (argc < 4) {
            printf("ERROR|strcheck needs operation input\n");
            return 1;
        }

        char *operation = argv[2];
        char *text = argv[3];
        char *secondText = argc > 4 ? argv[4] : "";

        if (strcmp(operation, "vowelconsonant") == 0) {
            int vowels = 0;
            int consonants = 0;
            for (int i = 0; text[i] != '\0'; i++) {
                char ch = (char)tolower((unsigned char)text[i]);
                if (strchr("aeiou", ch)) vowels++;
                else if (isalpha((unsigned char)ch)) consonants++;
            }
            printf("ANALYZE|Vowel Count: %d\\nConsonant Count: %d\n", vowels, consonants);
        } else if (strcmp(operation, "wordcount") == 0) {
            int words = 0;
            int inWord = 0;
            for (int i = 0; text[i] != '\0'; i++) {
                if (isspace((unsigned char)text[i])) inWord = 0;
                else if (!inWord) {
                    inWord = 1;
                    words++;
                }
            }
            printf("ANALYZE|Word Count: %d\n", words);
        } else if (strcmp(operation, "charfreq") == 0) {
            int freq[256] = {0};
            char message[1200] = "Character Frequency:";
            for (int i = 0; text[i] != '\0'; i++) {
                freq[(unsigned char)text[i]]++;
            }
            for (int i = 0; i < 256; i++) {
                if (freq[i] > 0) {
                    char part[48];
                    if (i == ' ') snprintf(part, sizeof(part), "\\n[space] => %d", freq[i]);
                    else snprintf(part, sizeof(part), "\\n%c => %d", i, freq[i]);
                    strncat(message, part, sizeof(message) - strlen(message) - 1);
                }
            }
            printf("ANALYZE|%s\n", message);
        } else if (strcmp(operation, "palindrome") == 0) {
            printf("ANALYZE|Palindrome String Check: %s\n", is_palindrome_string(text) ? "Yes" : "No");
        } else if (strcmp(operation, "anagram") == 0) {
            int c1[256];
            int c2[256];
            normalize_letters(text, c1);
            normalize_letters(secondText, c2);
            int same = 1;
            for (int i = 0; i < 256; i++) {
                if (c1[i] != c2[i]) {
                    same = 0;
                    break;
                }
            }
            printf("ANALYZE|Anagram Check: %s\n", same ? "Yes" : "No");
        } else if (strcmp(operation, "longestword") == 0) {
            char longest[256];
            int maxLen = 0;
            analyze_longest_word(text, longest, sizeof(longest), &maxLen);
            printf("ANALYZE|Longest Word Finder:\nWord: %s\nLength: %d\n", maxLen > 0 ? longest : "", maxLen);
        } else {
            printf("ERROR|Unknown string analyzer option\n");
            return 1;
        }
        return 0;
    }

    if (strcmp(mode, "table") == 0) {
        if (argc < 3) {
            printf("ERROR|table needs input\n");
            return 1;
        }
        int n = atoi(argv[2]);
        for (int i = 1; i <= 10; i++) {
            printf("TABLE|%d x %d = %d\n", n, i, n * i);
        }
        return 0;
    }

    printf("ERROR|Unknown mode\n");
    return 1;
}
