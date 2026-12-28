I run the membership list for our climbing club in Google Sheets. People type their membership code into column A and get it wrong constantly. I want column B to say TRUE if the code is OK and FALSE if not.

A code is always two capital letters, a dash, then 5 digits. Codes starting with XX- are test ones we made, so those should come out FALSE.

These are all real good ones:

AB-12345
QX-00921
MN-4471
TR-88120

And these are the sort of thing people type:

ab-12345
AB12345
XX-00001
AB-12345 (renewed)

Someone at the club told me to use this but it just gives me an error:

=REGEXMATCH(A2, "^(?!XX)[A-Z]{2}-\d{5}$")

I don't really know regex so please tell me what the bits mean.
