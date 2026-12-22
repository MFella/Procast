# Procast

Forecasting the next values of any numeric series.

## Language

**Series**:
An ordered list of numbers, where the order carries meaning (usually time).
_Avoid_: past data, prediction data

**Sheet**:
The user's editable table that holds the numbers a Series is taken from.
_Avoid_: worksheet

**Forecast**:
The values the model expects to come after the end of a Series.
_Avoid_: prediction result

**Forecast Job**:
One request to train a model on a Series and produce a Forecast; it can be watched and cancelled.
_Avoid_: prediction, training

**Baseline**:
The naive guess "the last value repeats", used to judge whether a Forecast is worth anything.

**Model Error**:
How far the model's guess is from known values that were hidden from it, shown next to the Baseline's error.

**Demo Series**:
A ready-made Series that lets a visitor try Procast without own data.

**Run**:
A finished Forecast Job together with its parameters and errors, kept so it can be compared with others.

**Window Size**:
How many previous values the model sees to guess the next one.

**Horizon**:
How many values ahead a Forecast goes.

**Forecast Strategy**:
Recursive feeds the model its own guesses one step at a time; direct returns the whole Horizon at once.
