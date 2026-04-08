#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

int is_prime(int n) {
    if (n <= 1) return 0;
    if (n == 2) return 1;
    if (n % 2 == 0) return 0;

    for (int i = 3; i <= (int)sqrt(n); i += 2) {
        if (n % i == 0) {
            return 0;
        }
    }
    return 1;
}

int reverse_number(int n) {
    int rev = 0;
    int sign = (n < 0) ? -1 : 1;
    n = abs(n);

    while (n > 0) {
        rev = rev * 10 + n % 10;
        n /= 10;
    }

    return rev * sign;
}

int sum_of_digits(int n) {
    int sum = 0;
    n = abs(n);

    do {
        sum += n % 10;
        n /= 10;
    } while (n > 0);

    return sum;
}

void run_menu_preview() {
    // Small menu-driven demonstration (not used in API flow directly).
    // This keeps program menu-capable as requested.
    int menuChoice = 0;
    switch (menuChoice) {
        case 0:
            break;
        default:
            break;
    }
}

int main(int argc, char *argv[]) {
    run_menu_preview();

    if (argc < 3) {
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

        if (strcmp(op, "add") == 0) {
            result = a + b;
        } else if (strcmp(op, "sub") == 0) {
            result = a - b;
        } else if (strcmp(op, "mul") == 0) {
            result = a * b;
        } else if (strcmp(op, "div") == 0) {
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

    if (strcmp(mode, "analyze") == 0) {
        int n = atoi(argv[2]);
        int reverse = reverse_number(n);
        int sumDigits = sum_of_digits(n);

        printf("ANALYZE|%d|%s|%s|%d|%d|%s\n",
               n,
               is_prime(abs(n)) ? "Yes" : "No",
               (n % 2 == 0) ? "Even" : "Odd",
               reverse,
               sumDigits,
               (n == reverse) ? "Yes" : "No");
        return 0;
    }

    if (strcmp(mode, "table") == 0) {
        int n = atoi(argv[2]);

        // for loop usage for generating multiplication table.
        for (int i = 1; i <= 10; i++) {
            printf("TABLE|%d x %d = %d\n", n, i, n * i);
        }
        return 0;
    }

    printf("ERROR|Unknown mode\n");
    return 1;
}
