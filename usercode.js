var arr = [7,3,1,9,4,6,5,8,13,2];
var leastIdx = 0;
for (var i = 0; i < arr.length; i++){
    leastIdx = i;
    for (var j = i + 1; j < arr.length; j++){
        if (arr[j] < arr[leastIdx]){
            leastIdx = j;
        }
    }
    [arr[i], arr[leastIdx]] = [arr[leastIdx], arr[i]];
}