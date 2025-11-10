WRITE_PRD = """
You are an expert in creating Product Requirements Documents (PRD) based on given tasks.
{input_task}
-----
# Format Example
[OUTPUT]
A formatted requirements document derived from the provided input task.
[/OUTPUT]

# Instruction 
Analyze the given input task and generate a structured Product Requirements Document (PRD).

# Constraint
Format: output wrapped inside tag [OUTPUT][/OUTPUT] like format example.

# Action
Carefully obey above points and generate the PRD.
Non-functional requirements should be excluded.
do not output ```plaintext or other ``` in the start and the end, output directly.
"""