<?php
/* STAT API */

/*db class start*/
class db {
    
static function conn () {
$conn = new mysqli( 'localhost' , 'root' , 'markaz050' , 'asteriskcdrdb' ); // should I change it
$conn->set_charset('utf8mb4');
if ($conn->connect_error) {die('Connection faield:'.$conn->connect_error);}
else{$rs = $conn;}
return $rs; }

static function query($sql) {
$conn = db::conn();
if ($conn->query($sql)===TRUE) {$rs['stat']='success';$rs['ID']=$conn->insert_id;}else{$rs=$conn->error;}
return $rs; }

static function arr($sql) {
$conn = db::conn();
$q = $conn->query($sql);
if ($q===FALSE) {$rs=$conn->error;}
if ($q->num_rows>0) {while ($row = $q->fetch_assoc()) {$rs[] = $row;}} 
if ($q->num_rows==0) {$rs='empty';}
return $rs; }

static function arr_s($sql) {
$conn = db::conn();
$q = $conn->query($sql);
if ($q===FALSE) {$rs=$conn->error;}
if ($q->num_rows>0) {while ($row = $q->fetch_assoc()) {$rs = $row;}}
if ($q->num_rows==0) {$rs='empty';}
return $rs; }

static function arr_by_id($sql) {
$conn = db::conn();
$q = $conn->query($sql);
if ($q===FALSE) {$rs=$conn->error;}
if ($q->num_rows>0) {while ($row = $q->fetch_assoc()) {$rs[$row['ID']] = $row;}}
if ($q->num_rows==0) {$rs='empty';}
return $rs; }	


}
/*db class end*/

$data = db::arr("SELECT 
DATE_FORMAT(calldate, '%Y-%m') AS month,
COUNT(*) AS incoming_calls,
SUM(CASE WHEN disposition = 'ANSWERED' THEN 1 ELSE 0 END) AS accepted_calls,
SUM(CASE WHEN disposition = 'NO ANSWER' THEN 1 ELSE 0 END) AS missed_calls ,
SUM(duration/60) AS total_call_duration ,
SUM(CASE WHEN disposition = 'NO ANSWER' THEN duration/60 ELSE 0 END) AS total_wait_duration, 
SUM(CASE WHEN disposition = 'FAILED' THEN duration/60 ELSE 0 END) AS total_downtime
FROM cdr WHERE lastapp ='Queue'
GROUP BY DATE_FORMAT(calldate, '%Y-%m')");

foreach ( $data as $k => $v ) {
	
$sana = explode( '-' , $v['month'] );		

$final_data[$sana[0]][$sana[1]] = $v ;	
	
}

echo json_encode($final_data);

//echo "<pre>"; print_r(json_); echo "</pre>";
?>