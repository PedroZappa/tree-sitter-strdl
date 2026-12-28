(binary_expression
  operator: ["%" "&&" "||" "??"] @operator_probe)

(assignment_expression
  operator: ["=" "+=" "-=" "*=" "/=" "%=" "&&=" "||=" "??="] @operator_probe)
