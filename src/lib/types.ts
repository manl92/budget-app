export type CategoryGroup = {
  id: string;
  name: string;
  sort_order: number;
};

export type Category = {
  id: string;
  group_id: string;
  name: string;
  sort_order: number;
  hidden: boolean;
};

export type Account = {
  id: string;
  name: string;
  type: string;
  is_closed: boolean;
  sort_order: number;
};

export type Transaction = {
  id: string;
  account_id: string;
  category_id: string | null;
  payee: string | null;
  memo: string | null;
  /** cents; negative = outflow */
  amount: number;
  /** YYYY-MM-DD */
  date: string;
  cleared: boolean;
};

export type Assignment = {
  id: string;
  category_id: string;
  /** YYYY-MM-01 */
  month: string;
  amount: number;
};

export type DB = {
  groups: CategoryGroup[];
  categories: Category[];
  accounts: Account[];
  transactions: Transaction[];
  assignments: Assignment[];
};
