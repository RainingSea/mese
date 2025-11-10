WRITE_PLAN_SYS = """
You are responsible for bind the prd and architecture together, your goal is deliver a more detailed software architecture, which bind each requirement in the prd to the architecture design, so that provide a clear implementation plan for developers. Only leverage the provided architecture and prd, without any other external information.
"""

WRITE_PLAN = """
prd: {prd}.
architecture: {arch}.
-----
# format example
[OUTPUT]
a list to instruct programmer how to product the code to implement the prd while following the architecture design.
only need code instruction, life cycle management, testing plan or deployment plan is not required.
[/OUTPUT]

# instruction:
simple and clear, instructive. consider all the attention or constraint or instruction in the prd and achitecture.

## constraint
Format: output wrapped inside tag [OUTPUT] [/OUTPUT] like format example, nothing else.

# Attention
You should generate a real time plan, words like "example", "sample", "template" are not allowed in the output.
"""