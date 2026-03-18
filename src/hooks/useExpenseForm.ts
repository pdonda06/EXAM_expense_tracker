import { useState, useCallback } from "react";
import { ExpenseCategory } from "@/types/expense";

interface ExpenseFormValues {
  title: string;
  amount: string; // string for input, converted to cents on submit
  category: ExpenseCategory;
  date: string;
  note: string;
}

interface ExpenseFormErrors {
  title?: string;
  amount?: string;
  category?: string;
  date?: string;
}

interface UseExpenseFormOptions {
  initialValues?: Partial<{
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    note: string;
  }>;
}

const VALID_CATEGORIES: ExpenseCategory[] = [
  "food",
  "transport",
  "housing",
  "health",
  "entertainment",
  "education",
  "shopping",
  "other",
];

export function useExpenseForm(options?: UseExpenseFormOptions) {
  const init = options?.initialValues;

  const [values, setValues] = useState<ExpenseFormValues>({
    title: init?.title ?? "",
    amount: init?.amount ? (init.amount / 100).toString() : "",
    category: init?.category ?? "food",
    date: init?.date ?? new Date().toISOString().split("T")[0],
    note: init?.note ?? "",
  });

  const [errors, setErrors] = useState<ExpenseFormErrors>({});

  const handleChange = useCallback(
    (field: keyof ExpenseFormValues, value: string) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      // Clear error for this field
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    []
  );

  const validate = useCallback((): boolean => {
    const newErrors: ExpenseFormErrors = {};

    if (!values.title.trim()) {
      newErrors.title = "Title is required";
    }

    const amountNum = parseFloat(values.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      newErrors.amount = "Amount must be greater than 0";
    }

    if (
      !VALID_CATEGORIES.includes(values.category as ExpenseCategory)
    ) {
      newErrors.category = "Invalid category";
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(values.date)) {
      newErrors.date = "Date must be in YYYY-MM-DD format";
    } else {
      const d = new Date(values.date);
      if (isNaN(d.getTime())) {
        newErrors.date = "Invalid date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [values]);

  const handleSubmit = useCallback(
    (
      onSubmit: (data: {
        title: string;
        amount: number;
        category: ExpenseCategory;
        date: string;
        note?: string;
      }) => void
    ) => {
      if (!validate()) return;

      const amountCents = Math.round(parseFloat(values.amount) * 100);

      onSubmit({
        title: values.title.trim(),
        amount: amountCents,
        category: values.category,
        date: values.date,
        note: values.note.trim() || undefined,
      });
    },
    [values, validate]
  );

  const reset = useCallback(() => {
    setValues({
      title: init?.title ?? "",
      amount: init?.amount ? (init.amount / 100).toString() : "",
      category: init?.category ?? "food",
      date: init?.date ?? new Date().toISOString().split("T")[0],
      note: init?.note ?? "",
    });
    setErrors({});
  }, [init]);

  return { values, handleChange, errors, handleSubmit, reset };
}
